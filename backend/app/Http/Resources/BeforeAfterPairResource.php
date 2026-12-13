<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class BeforeAfterPairResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'label_before' => $this->label_before,
            'label_after' => $this->label_after,
            'position' => $this->position,
            'before_media' => $this->whenLoaded('beforeMedia', fn () => new MediaAssetResource($this->beforeMedia)),
            'after_media' => $this->whenLoaded('afterMedia', fn () => new MediaAssetResource($this->afterMedia)),
        ];
    }
}
