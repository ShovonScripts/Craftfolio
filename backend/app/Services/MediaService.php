<?php

namespace App\Services;

use App\Enums\MediaKind;
use App\Enums\MediaStatus;
use App\Jobs\ProcessImageVariants;
use App\Jobs\ProcessVideo;
use App\Models\MediaAsset;
use App\Models\Portfolio;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\Process\ExecutableFinder;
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
            'status' => in_array($kind, [MediaKind::Image, MediaKind::Video], true)
                ? MediaStatus::Pending
                : MediaStatus::Ready,
        ]);

        if ($kind === MediaKind::Image) {
            ProcessImageVariants::dispatch($asset->id);
        } elseif ($kind === MediaKind::Video) {
            ProcessVideo::dispatch($asset->id);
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

            try {
                $source = $this->normalizeExifOrientation($source, $contents, $asset->mime);

                $origWidth = imagesx($source);
                $origHeight = imagesy($source);
                $blurhash = BlurhashEncoder::encode($source);

                $useWebp = function_exists('imagewebp');
                $ext = $useWebp ? 'webp' : 'jpg';
                $baseDir = pathinfo($asset->path, PATHINFO_DIRNAME);
                $prefix = ($baseDir === '.' || $baseDir === '') ? '' : "{$baseDir}/";
                $baseName = pathinfo($asset->path, PATHINFO_FILENAME);

                $variants = [];
                foreach (self::VARIANT_WIDTHS as $label => $maxWidth) {
                    $targetWidth = min($origWidth, $maxWidth);
                    $targetHeight = (int) max(1, round(($origHeight / max(1, $origWidth)) * $targetWidth));

                    $canvas = imagecreatetruecolor($targetWidth, $targetHeight);
                    if ($useWebp) {
                        imagealphablending($canvas, false);
                        imagesavealpha($canvas, true);
                    } else {
                        $white = imagecolorallocate($canvas, 255, 255, 255);
                        imagefill($canvas, 0, 0, $white);
                        imagealphablending($canvas, true);
                    }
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
                        $variantPath = "{$prefix}{$baseName}_{$label}.{$ext}";
                        $disk->put($variantPath, $encoded);
                        $variants[$label] = $variantPath;
                    }
                }
            } finally {
                imagedestroy($source);
            }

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

    public function processVideo(MediaAsset $asset): void
    {
        if ($asset->kind !== MediaKind::Video) {
            return;
        }

        $finder = new ExecutableFinder;
        $ffmpeg = env('FFMPEG_PATH') ?: $finder->find('ffmpeg');
        $ffprobe = env('FFPROBE_PATH') ?: $finder->find('ffprobe');

        if (! $ffmpeg || ! $ffprobe) {
            $asset->update([
                'status' => MediaStatus::Ready,
                'meta' => array_merge($asset->meta ?? [], ['ffmpeg_available' => false]),
            ]);

            return;
        }

        $asset->update(['status' => MediaStatus::Processing]);

        try {
            $disk = Storage::disk($asset->disk);
            $inputPath = $disk->path($asset->path);
            $baseDir = pathinfo($asset->path, PATHINFO_DIRNAME);
            $baseName = pathinfo($asset->path, PATHINFO_FILENAME);

            $probe = Process::run([
                $ffprobe,
                '-v', 'quiet',
                '-print_format', 'json',
                '-show_streams',
                '-show_format',
                $inputPath,
            ]);

            $width = null;
            $height = null;
            $duration = null;

            if ($probe->successful()) {
                $info = json_decode($probe->output(), true);
                $videoStream = collect($info['streams'] ?? [])->firstWhere('codec_type', 'video');
                if (is_array($videoStream)) {
                    $width = isset($videoStream['width']) ? (int) $videoStream['width'] : null;
                    $height = isset($videoStream['height']) ? (int) $videoStream['height'] : null;
                }
                if (isset($info['format']['duration'])) {
                    $duration = (int) round((float) $info['format']['duration']);
                }
            }

            $variants = [];
            $previewRel = "{$baseDir}/{$baseName}_preview.mp4";
            $previewAbs = $disk->path($previewRel);

            $previewProc = Process::run([
                $ffmpeg, '-y', '-i', $inputPath,
                '-t', '4', '-an',
                '-vf', 'scale=640:-2',
                '-movflags', '+faststart',
                $previewAbs,
            ]);

            if ($previewProc->successful() && file_exists($previewAbs)) {
                $variants['preview'] = $previewRel;
            }

            $asset->update([
                'width' => $width,
                'height' => $height,
                'duration_sec' => $duration,
                'variants' => $variants,
                'status' => MediaStatus::Ready,
                'meta' => array_merge($asset->meta ?? [], ['ffmpeg_available' => true]),
            ]);
        } catch (Throwable $e) {
            $asset->update([
                'status' => MediaStatus::Failed,
                'meta' => array_merge($asset->meta ?? [], ['error' => $e->getMessage()]),
            ]);

            throw $e;
        }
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

    private function normalizeExifOrientation(GdImage $source, string $contents, string $mime): GdImage
    {
        if ($mime !== 'image/jpeg' || ! function_exists('exif_read_data')) {
            return $source;
        }

        $exif = @exif_read_data('data://image/jpeg;base64,'.base64_encode($contents));
        $orientation = is_array($exif) ? (int) ($exif['Orientation'] ?? 1) : 1;

        $angle = match ($orientation) {
            3 => 180,
            6 => -90,
            8 => 90,
            default => 0,
        };

        if ($angle === 0) {
            return $source;
        }

        $rotated = @imagerotate($source, $angle, 0);
        if (! $rotated instanceof GdImage) {
            return $source;
        }

        imagedestroy($source);

        return $rotated;
    }
}
