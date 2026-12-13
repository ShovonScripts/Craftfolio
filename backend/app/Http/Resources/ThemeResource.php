<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ThemeResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'key' => $this->key,
            'name' => $this->name,
            'config' => $this->config,
            'is_active' => (bool) $this->is_active,
        ];
    }
}
