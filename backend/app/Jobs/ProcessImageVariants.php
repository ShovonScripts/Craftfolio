<?php

namespace App\Jobs;

use App\Models\MediaAsset;
use App\Services\MediaService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessImageVariants implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public readonly int $mediaAssetId) {}

    public function handle(MediaService $mediaService): void
    {
        $asset = MediaAsset::find($this->mediaAssetId);
        if (! $asset) {
            return;
        }

        $mediaService->processImageVariants($asset);
    }
}
