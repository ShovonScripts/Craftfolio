<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Tag\StoreTagRequest;
use App\Http\Requests\Tag\UpdateTagRequest;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class TagController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        return TagResource::collection($portfolio->tags()->orderBy('name')->get());
    }

    public function store(StoreTagRequest $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $name = $request->string('name')->toString();
        $slug = $request->input('slug') ?: Str::slug($name);

        if ($portfolio->tags()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $tag = Tag::create([
            'portfolio_id' => $portfolio->id,
            'name' => $name,
            'slug' => $slug,
        ]);

        return (new TagResource($tag))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateTagRequest $request, Tag $tag): TagResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        abort_unless($tag->portfolio_id === $portfolio->id, 403);

        $tag->update($request->validated());

        return new TagResource($tag->fresh());
    }

    public function destroy(Request $request, Tag $tag): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        abort_unless($tag->portfolio_id === $portfolio->id, 403);

        $tag->delete();

        return response()->json(null, 204);
    }
}
