<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ClientResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'url' => $this->url,
            'position' => $this->position,
            'logo' => $this->whenLoaded('logoMedia', fn () => $this->logoMedia ? new MediaAssetResource($this->logoMedia) : null),
        ];
    }
}
