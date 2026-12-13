<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\AttachProjectMediaRequest;
use App\Http\Requests\Project\ReorderProjectsRequest;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectMediaResource;
use App\Http\Resources\ProjectResource;
use App\Jobs\RevalidateFrontend;
use App\Models\MediaAsset;
use App\Models\Portfolio;
use App\Models\Project;
use App\Models\ProjectMedia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $perPage = min(50, max(1, (int) $request->integer('per_page', 20)));

        $query = $portfolio->projects()
            ->with(['category', 'coverMedia', 'previewMedia', 'tags']);

        if ($request->filled('type')) {
            $query->where('type', $request->string('type')->toString());
        }

        if ($request->filled('category')) {
            $cat = $request->string('category')->toString();
            $query->whereHas('category', fn ($q) => $q->where('slug', $cat)->orWhere('id', $cat));
        }

        if ($request->has('published')) {
            $query->where('is_published', $request->boolean('published'));
        }

        return ProjectResource::collection($query->paginate($perPage));
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validated();

        $slug = $validated['slug'] ?? $this->uniqueSlug($portfolio, $validated['title']);
        $nextPosition = ((int) $portfolio->projects()->max('position')) + 1;

        $project = Project::create([
            'portfolio_id' => $portfolio->id,
            'category_id' => $validated['category_id'] ?? null,
            'type' => $validated['type'],
            'title' => $validated['title'],
            'slug' => $slug,
            'summary' => $validated['summary'] ?? null,
            'description' => $validated['description'] ?? null,
            'client_name' => $validated['client_name'] ?? null,
            'role' => $validated['role'] ?? null,
            'year' => $validated['year'] ?? null,
            'tools' => $validated['tools'] ?? null,
            'video_provider' => $validated['video_provider'] ?? null,
            'video_url' => $validated['video_url'] ?? null,
            'cover_media_id' => $this->resolveMediaId($portfolio, $validated['cover_media_ulid'] ?? null),
            'preview_media_id' => $this->resolveMediaId($portfolio, $validated['preview_media_ulid'] ?? null),
            'is_featured' => (bool) ($validated['is_featured'] ?? false),
            'is_published' => (bool) ($validated['is_published'] ?? false),
            'position' => $nextPosition,
        ]);

        if (! empty($validated['tag_ids'])) {
            $project->tags()->sync($validated['tag_ids']);
        }

        RevalidateFrontend::dispatch(['portfolio']);

        return (new ProjectResource($project->load(['category', 'coverMedia', 'previewMedia', 'tags', 'mediaItems.mediaAsset'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Project $project): ProjectResource
    {
        Gate::authorize('view', $project);

        return new ProjectResource(
            $project->load([
                'category',
                'coverMedia',
                'previewMedia',
                'tags',
                'mediaItems.mediaAsset',
                'beforeAfterPairs.beforeMedia',
                'beforeAfterPairs.afterMedia',
            ])
        );
    }

    public function update(UpdateProjectRequest $request, Project $project): ProjectResource
    {
        Gate::authorize('update', $project);

        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validated();

        if (array_key_exists('cover_media_ulid', $validated)) {
            $validated['cover_media_id'] = $this->resolveMediaId($portfolio, $validated['cover_media_ulid']);
            unset($validated['cover_media_ulid']);
        }

        if (array_key_exists('preview_media_ulid', $validated)) {
            $validated['preview_media_id'] = $this->resolveMediaId($portfolio, $validated['preview_media_ulid']);
            unset($validated['preview_media_ulid']);
        }

        $tagIds = $validated['tag_ids'] ?? null;
        unset($validated['tag_ids']);

        $project->update($validated);

        if ($tagIds !== null) {
            $project->tags()->sync($tagIds);
        }

        RevalidateFrontend::dispatch(['portfolio']);

        return new ProjectResource(
            $project->fresh(['category', 'coverMedia', 'previewMedia', 'tags', 'mediaItems.mediaAsset'])
        );
    }

    public function destroy(Project $project): JsonResponse
    {
        Gate::authorize('delete', $project);

        $project->delete();

        RevalidateFrontend::dispatch(['portfolio']);

        return response()->json(null, 204);
    }

    public function reorder(ReorderProjectsRequest $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        foreach (array_values($request->validated('order')) as $position => $ulid) {
            Project::where('portfolio_id', $portfolio->id)
                ->where('ulid', $ulid)
                ->update(['position' => $position]);
        }

        RevalidateFrontend::dispatch(['portfolio']);

        return response()->json(['data' => ['message' => 'Projects reordered.']]);
    }

    public function attachMedia(AttachProjectMediaRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('update', $project);

        $portfolio = $request->user()->portfolio()->firstOrFail();
        $media = MediaAsset::where('portfolio_id', $portfolio->id)
            ->where('ulid', $request->string('media_id')->toString())
            ->firstOrFail();

        $nextPosition = ((int) $project->mediaItems()->max('position')) + 1;

        $item = ProjectMedia::create([
            'project_id' => $project->id,
            'media_asset_id' => $media->id,
            'position' => $nextPosition,
            'caption' => $request->input('caption'),
        ]);

        return (new ProjectMediaResource($item->load('mediaAsset')))
            ->response()
            ->setStatusCode(201);
    }

    public function reorderMedia(ReorderProjectsRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('update', $project);

        $mediaMap = MediaAsset::where('portfolio_id', $project->portfolio_id)
            ->whereIn('ulid', $request->validated('order'))
            ->pluck('id', 'ulid');

        foreach (array_values($request->validated('order')) as $position => $ulid) {
            if (isset($mediaMap[$ulid])) {
                ProjectMedia::where('project_id', $project->id)
                    ->where('media_asset_id', $mediaMap[$ulid])
                    ->update(['position' => $position]);
            }
        }

        return response()->json(['data' => ['message' => 'Project media reordered.']]);
    }

    public function detachMedia(Project $project, MediaAsset $mediaAsset): JsonResponse
    {
        Gate::authorize('update', $project);

        ProjectMedia::where('project_id', $project->id)
            ->where('media_asset_id', $mediaAsset->id)
            ->delete();

        return response()->json(null, 204);
    }

    private function resolveMediaId(Portfolio $portfolio, ?string $ulid): ?int
    {
        if (! $ulid) {
            return null;
        }

        return MediaAsset::where('portfolio_id', $portfolio->id)
            ->where('ulid', $ulid)
            ->value('id');
    }

    private function uniqueSlug(Portfolio $portfolio, string $title): string
    {
        $base = Str::slug($title) ?: 'project';
        $slug = $base;
        $counter = 1;

        while ($portfolio->projects()->withTrashed()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
