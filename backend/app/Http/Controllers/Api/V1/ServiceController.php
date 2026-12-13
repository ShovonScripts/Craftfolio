<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Resources\ServiceResource;
use App\Models\Portfolio;
use App\Models\Service;

class ServiceController extends PortfolioItemController
{
    protected function modelClass(): string
    {
        return Service::class;
    }

    protected function resourceClass(): string
    {
        return ServiceResource::class;
    }

    protected function storeRules(Portfolio $portfolio): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:3000'],
            'price_from' => ['nullable', 'numeric', 'min:0', 'max:9999999.99'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'unit' => ['nullable', 'string', 'max:30'],
            'icon' => ['nullable', 'string', 'max:60'],
            'is_visible' => ['sometimes', 'boolean'],
        ];
    }

    protected function updateRules(Portfolio $portfolio): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:3000'],
            'price_from' => ['nullable', 'numeric', 'min:0', 'max:9999999.99'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'unit' => ['nullable', 'string', 'max:30'],
            'icon' => ['nullable', 'string', 'max:60'],
            'is_visible' => ['sometimes', 'boolean'],
        ];
    }
}
