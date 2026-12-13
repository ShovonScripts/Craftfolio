<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Resources\SkillResource;
use App\Models\Portfolio;
use App\Models\Skill;

class SkillController extends PortfolioItemController
{
    protected function modelClass(): string
    {
        return Skill::class;
    }

    protected function resourceClass(): string
    {
        return SkillResource::class;
    }

    protected function storeRules(Portfolio $portfolio): array
    {
        return [
            'name' => ['required', 'string', 'max:80'],
            'level' => ['nullable', 'integer', 'min:0', 'max:100'],
            'group' => ['nullable', 'string', 'max:60'],
        ];
    }

    protected function updateRules(Portfolio $portfolio): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:80'],
            'level' => ['nullable', 'integer', 'min:0', 'max:100'],
            'group' => ['nullable', 'string', 'max:60'],
        ];
    }
}
