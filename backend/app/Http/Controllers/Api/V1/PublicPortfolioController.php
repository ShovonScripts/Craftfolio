<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use App\Http\Resources\PublicPortfolioResource;
use App\Models\Portfolio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PublicPortfolioController extends Controller
{
    public function show(): PublicPortfolioResource
    {
        $portfolio = $this->publishedPortfolioOrFail();

        $portfolio->load([
            'niche',
            'theme',
            'avatarMedia',
            'showreelMedia',
            'sections' => fn ($q) => $q->where('is_visible', true)->orderBy('position'),
            'categories' => fn ($q) => $q->orderBy('position'),
            'services' => fn ($q) => $q->where('is_visible', true)->orderBy('position'),
            'testimonials' => fn ($q) => $q->where('is_visible', true)->with('avatarMedia')->orderBy('position'),
            'clients' => fn ($q) => $q->with('logoMedia')->orderBy('position'),
            'skills' => fn ($q) => $q->orderBy('position'),
            'socialLinks' => fn ($q) => $q->orderBy('position'),
        ]);

        return new PublicPortfolioResource($portfolio);
    }

    public function projects(Request $request): AnonymousResourceCollection
    {
        $portfolio = $this->publishedPortfolioOrFail();
        $perPage = min(50, max(1, (int) $request->integer('per_page', 12)));

        $query = $portfolio->projects()
            ->where('is_published', true)
            ->with(['category', 'coverMedia', 'previewMedia', 'tags']);

        if ($request->filled('type')) {
            $query->where('type', $request->string('type')->toString());
        }

        if ($request->filled('category')) {
            $slug = $request->string('category')->toString();
            $query->whereHas('category', fn ($q) => $q->where('slug', $slug));
        }

        if ($request->has('featured')) {
            $query->where('is_featured', $request->boolean('featured'));
        }

        return ProjectResource::collection($query->paginate($perPage));
    }

    public function project(string $slug): ProjectResource
    {
        $portfolio = $this->publishedPortfolioOrFail();

        $project = $portfolio->projects()
            ->where('is_published', true)
            ->where('slug', $slug)
            ->with([
                'category',
                'coverMedia',
                'previewMedia',
                'tags',
                'mediaItems.mediaAsset',
                'beforeAfterPairs.beforeMedia',
                'beforeAfterPairs.afterMedia',
            ])
            ->firstOrFail();

        return new ProjectResource($project);
    }

    public function sitemap(): JsonResponse
    {
        $portfolio = Portfolio::query()->where('is_published', true)->first();

        if (! $portfolio) {
            return response()->json([
                'data' => [
                    'is_published' => false,
                    'updated_at' => null,
                    'projects' => [],
                ],
            ]);
        }

        $projects = $portfolio->projects()
            ->where('is_published', true)
            ->orderBy('position')
            ->get(['slug', 'updated_at'])
            ->map(fn ($project) => [
                'slug' => $project->slug,
                'updated_at' => $project->updated_at?->toIso8601String(),
            ]);

        return response()->json([
            'data' => [
                'is_published' => true,
                'updated_at' => $portfolio->updated_at?->toIso8601String(),
                'projects' => $projects,
            ],
        ]);
    }

    private function publishedPortfolioOrFail(): Portfolio
    {
        return Portfolio::query()
            ->where('is_published', true)
            ->firstOrFail();
    }
}
