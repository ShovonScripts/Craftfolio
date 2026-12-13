<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ProjectMediaResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'position' => $this->position,
            'caption' => $this->caption,
            'media' => $this->whenLoaded('mediaAsset', fn () => new MediaAssetResource($this->mediaAsset)),
        ];
    }
}
