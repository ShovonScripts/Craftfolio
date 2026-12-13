<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class SkillResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'level' => $this->level,
            'group' => $this->group,
            'position' => $this->position,
        ];
    }
}
