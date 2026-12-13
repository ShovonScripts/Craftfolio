<?php

namespace App\Services;

use App\Enums\MediaKind;
use App\Enums\MediaStatus;
use App\Jobs\ProcessImageVariants;
use App\Models\MediaAsset;
use App\Models\Portfolio;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class MediaService
{
    /**
     * @var array<string, int>
     */
    private const VARIANT_WIDTHS = [
        'thumb' => 320,
        'md' => 960,
        'lg' => 1920,
    ];

    /**
     * Returns upload instructions (local multipart endpoint for cPanel, or signed S3/R2 in future).
     *
     * @return array<string, string>
     */
    public function signUpload(): array
    {
        return [
            'mode' => 'local',
            'method' => 'POST',
            'upload_url' => url('/api/v1/media'),
            'disk' => $this->defaultDisk(),
        ];
    }

    /**
     * Stores an uploaded file or registers an already-uploaded path, then dispatches processing.
     *
     * @param  array{kind?: string|null, alt_text?: string|null, path?: string|null, original_name?: string|null, mime?: string|null, size_bytes?: int|null}  $data
     */
    public function storeUpload(Portfolio $portfolio, ?UploadedFile $file, array $data): MediaAsset
    {
        $disk = $this->defaultDisk();

        if ($file !== null) {
            $mime = $file->getMimeType() ?: $file->getClientMimeType() ?: 'application/octet-stream';
            $kind = $this->resolveKind($data['kind'] ?? null, $mime);
            $directory = sprintf('portfolios/%s/%s', $portfolio->ulid, now()->format('Y/m'));
            $extension = $file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin';
            $filename = Str::ulid().'.'.strtolower($extension);
            $path = $file->storeAs($directory, $filename, ['disk' => $disk]);

            if ($path === false) {
                throw new RuntimeException('Failed to store uploaded file.');
            }

            $originalName = $file->getClientOriginalName();
            $sizeBytes = $file->getSize() ?: 0;
        } else {
            $path = (string) ($data['path'] ?? '');
            $mime = (string) ($data['mime'] ?? 'application/octet-stream');
            $kind = $this->resolveKind($data['kind'] ?? null, $mime);
            $originalName = (string) ($data['original_name'] ?? basename($path));
            $sizeBytes = (int) ($data['size_bytes'] ?? 0);
        }

        $asset = MediaAsset::create([
            'portfolio_id' => $portfolio->id,
            'kind' => $kind,
            'disk' => $disk,
            'path' => $path,
            'original_name' => $originalName,
            'mime' => $mime,
            'size_bytes' => $sizeBytes,
            'alt_text' => $data['alt_text'] ?? null,
            'status' => $kind === MediaKind::Image ? MediaStatus::Pending : MediaStatus::Ready,
        ]);

        if ($kind === MediaKind::Image) {
            ProcessImageVariants::dispatch($asset->id);
        }

        return $asset->fresh();
    }

    public function processImageVariants(MediaAsset $asset): void
    {
        if ($asset->kind !== MediaKind::Image) {
            return;
        }

        $asset->update(['status' => MediaStatus::Processing]);

        try {
            $disk = Storage::disk($asset->disk);
            $contents = $disk->get($asset->path);

            if ($contents === null) {
                throw new RuntimeException("Media file [{$asset->path}] not found on disk [{$asset->disk}].");
            }

            $source = @imagecreatefromstring($contents);
            if (! $source instanceof GdImage) {
                throw new RuntimeException('Unable to decode image with GD.');
            }

            $origWidth = imagesx($source);
            $origHeight = imagesy($source);
            $blurhash = BlurhashEncoder::encode($source);

            $useWebp = function_exists('imagewebp');
            $ext = $useWebp ? 'webp' : 'jpg';
            $baseDir = pathinfo($asset->path, PATHINFO_DIRNAME);
            $baseName = pathinfo($asset->path, PATHINFO_FILENAME);

            $variants = [];
            foreach (self::VARIANT_WIDTHS as $label => $maxWidth) {
                $targetWidth = min($origWidth, $maxWidth);
                $targetHeight = (int) max(1, round(($origHeight / max(1, $origWidth)) * $targetWidth));

                $canvas = imagecreatetruecolor($targetWidth, $targetHeight);
                imagealphablending($canvas, false);
                imagesavealpha($canvas, true);
                imagecopyresampled($canvas, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $origWidth, $origHeight);

                ob_start();
                if ($useWebp) {
                    imagewebp($canvas, null, 82);
                } else {
                    imagejpeg($canvas, null, 85);
                }
                $encoded = ob_get_clean();
                imagedestroy($canvas);

                if ($encoded !== false) {
                    $variantPath = "{$baseDir}/{$baseName}_{$label}.{$ext}";
                    $disk->put($variantPath, $encoded);
                    $variants[$label] = $variantPath;
                }
            }

            imagedestroy($source);

            $asset->update([
                'width' => $origWidth,
                'height' => $origHeight,
                'blurhash' => $blurhash,
                'variants' => $variants,
                'status' => MediaStatus::Ready,
            ]);
        } catch (Throwable $e) {
            $asset->update([
                'status' => MediaStatus::Failed,
                'meta' => array_merge($asset->meta ?? [], ['error' => $e->getMessage()]),
            ]);

            throw $e;
        }
    }

    public function deleteAsset(MediaAsset $asset): void
    {
        $disk = Storage::disk($asset->disk);
        $paths = array_filter([
            $asset->path,
            ...array_values($asset->variants ?? []),
        ]);

        if ($paths !== []) {
            $disk->delete($paths);
        }

        $asset->delete();
    }

    private function defaultDisk(): string
    {
        $configured = (string) config('filesystems.default', 'public');

        return $configured === 'local' ? 'public' : $configured;
    }

    private function resolveKind(?string $explicit, string $mime): MediaKind
    {
        if ($explicit !== null) {
            return MediaKind::from($explicit);
        }

        if (str_starts_with($mime, 'image/')) {
            return MediaKind::Image;
        }

        if (str_starts_with($mime, 'video/')) {
            return MediaKind::Video;
        }

        return MediaKind::File;
    }
}
