<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class SocialLinkResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'platform' => $this->platform,
            'url' => $this->url,
            'position' => $this->position,
        ];
    }
}
