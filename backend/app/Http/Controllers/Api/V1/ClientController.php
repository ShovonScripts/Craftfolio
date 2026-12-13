<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Resources\ClientResource;
use App\Models\Client;
use App\Models\Portfolio;
use Illuminate\Validation\Rule;

class ClientController extends PortfolioItemController
{
    protected function modelClass(): string
    {
        return Client::class;
    }

    protected function resourceClass(): string
    {
        return ClientResource::class;
    }

    protected function relations(): array
    {
        return ['logoMedia'];
    }

    protected function storeRules(Portfolio $portfolio): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'logo_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolio->id),
            ],
            'url' => ['nullable', 'url', 'max:500'],
        ];
    }

    protected function updateRules(Portfolio $portfolio): array
    {
        return [
            'name' => ['sometimes', 'string', 'max:120'],
            'logo_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolio->id),
            ],
            'url' => ['nullable', 'url', 'max:500'],
        ];
    }

    protected function prepareAttributes(Portfolio $portfolio, array $validated): array
    {
        if (array_key_exists('logo_media_ulid', $validated)) {
            $validated['logo_media_id'] = $this->resolveMediaId($portfolio, $validated['logo_media_ulid']);
            unset($validated['logo_media_ulid']);
        }

        return $validated;
    }
}
