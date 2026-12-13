<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

/**
 * Authenticated owner + portfolio summary for GET /api/v1/me.
 */
class MeResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $portfolio = $this->portfolio;

        return [
            'user' => [
                'ulid' => $this->ulid,
                'name' => $this->name,
                'email' => $this->email,
                'role' => $this->role?->value ?? 'owner',
            ],
            'portfolio' => $portfolio ? [
                'ulid' => $portfolio->ulid,
                'display_name' => $portfolio->display_name,
                'headline' => $portfolio->headline,
                'is_published' => (bool) $portfolio->is_published,
                'niche' => $portfolio->niche?->key,
                'theme' => $portfolio->theme?->key,
            ] : null,
        ];
    }
}
