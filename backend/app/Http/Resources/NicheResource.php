<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class NicheResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'key' => $this->key,
            'label' => $this->label,
            'icon' => $this->icon,
            'default_sections' => $this->default_sections,
            'project_types' => $this->project_types,
        ];
    }
}
