<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class SectionResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'type' => $this->type->value,
            'position' => $this->position,
            'is_visible' => (bool) $this->is_visible,
            'content' => $this->content ?? [],
        ];
    }
}
