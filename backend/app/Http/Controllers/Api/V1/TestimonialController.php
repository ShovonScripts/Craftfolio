<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Resources\TestimonialResource;
use App\Models\Portfolio;
use App\Models\Testimonial;
use Illuminate\Validation\Rule;

class TestimonialController extends PortfolioItemController
{
    protected function modelClass(): string
    {
        return Testimonial::class;
    }

    protected function resourceClass(): string
    {
        return TestimonialResource::class;
    }

    protected function relations(): array
    {
        return ['avatarMedia'];
    }

    protected function storeRules(Portfolio $portfolio): array
    {
        return [
            'author_name' => ['required', 'string', 'max:120'],
            'author_role' => ['nullable', 'string', 'max:120'],
            'author_company' => ['nullable', 'string', 'max:120'],
            'avatar_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolio->id),
            ],
            'quote' => ['required', 'string', 'max:2000'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'is_visible' => ['sometimes', 'boolean'],
        ];
    }

    protected function updateRules(Portfolio $portfolio): array
    {
        return [
            'author_name' => ['sometimes', 'string', 'max:120'],
            'author_role' => ['nullable', 'string', 'max:120'],
            'author_company' => ['nullable', 'string', 'max:120'],
            'avatar_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolio->id),
            ],
            'quote' => ['sometimes', 'string', 'max:2000'],
            'rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'is_visible' => ['sometimes', 'boolean'],
        ];
    }

    protected function prepareAttributes(Portfolio $portfolio, array $validated): array
    {
        if (array_key_exists('avatar_media_ulid', $validated)) {
            $validated['avatar_media_id'] = $this->resolveMediaId($portfolio, $validated['avatar_media_ulid']);
            unset($validated['avatar_media_ulid']);
        }

        return $validated;
    }
}
