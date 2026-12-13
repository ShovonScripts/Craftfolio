<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaAssetResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $disk = Storage::disk($this->disk);
        $variants = $this->variants ?? [];

        $urls = [
            'original' => $disk->url($this->path),
        ];

        foreach (['thumb', 'md', 'lg', 'preview'] as $size) {
            if (isset($variants[$size])) {
                $urls[$size] = $disk->url($variants[$size]);
            }
        }

        return [
            'ulid' => $this->ulid,
            'kind' => $this->kind->value,
            'status' => $this->status->value,
            'alt_text' => $this->alt_text,
            'width' => $this->width,
            'height' => $this->height,
            'duration_sec' => $this->duration_sec,
            'blurhash' => $this->blurhash,
            'original_name' => $this->original_name,
            'mime' => $this->mime,
            'size_bytes' => $this->size_bytes,
            'urls' => $urls,
        ];
    }
}
