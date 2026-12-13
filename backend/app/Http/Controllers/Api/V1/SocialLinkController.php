<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Resources\SocialLinkResource;
use App\Models\Portfolio;
use App\Models\SocialLink;

class SocialLinkController extends PortfolioItemController
{
    protected function modelClass(): string
    {
        return SocialLink::class;
    }

    protected function resourceClass(): string
    {
        return SocialLinkResource::class;
    }

    protected function storeRules(Portfolio $portfolio): array
    {
        return [
            'platform' => ['required', 'string', 'max:30'],
            'url' => ['required', 'url', 'max:500'],
        ];
    }

    protected function updateRules(Portfolio $portfolio): array
    {
        return [
            'platform' => ['sometimes', 'string', 'max:30'],
            'url' => ['sometimes', 'url', 'max:500'],
        ];
    }
}
