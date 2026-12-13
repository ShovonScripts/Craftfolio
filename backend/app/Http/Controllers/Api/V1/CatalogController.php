<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\NicheResource;
use App\Http\Resources\ThemeResource;
use App\Models\Niche;
use App\Models\Theme;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CatalogController extends Controller
{
    public function niches(): AnonymousResourceCollection
    {
        return NicheResource::collection(Niche::query()->orderBy('id')->get());
    }

    public function themes(): AnonymousResourceCollection
    {
        return ThemeResource::collection(
            Theme::query()->where('is_active', true)->orderBy('id')->get()
        );
    }
}
