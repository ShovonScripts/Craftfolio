<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class TestimonialResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'author_name' => $this->author_name,
            'author_role' => $this->author_role,
            'author_company' => $this->author_company,
            'quote' => $this->quote,
            'rating' => $this->rating,
            'position' => $this->position,
            'is_visible' => (bool) $this->is_visible,
            'avatar' => $this->whenLoaded('avatarMedia', fn () => $this->avatarMedia ? new MediaAssetResource($this->avatarMedia) : null),
        ];
    }
}
