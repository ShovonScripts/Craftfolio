<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ServiceResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'price_from' => $this->price_from !== null ? (float) $this->price_from : null,
            'currency' => $this->currency,
            'unit' => $this->unit,
            'icon' => $this->icon,
            'position' => $this->position,
            'is_visible' => (bool) $this->is_visible,
        ];
    }
}
