<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        return CategoryResource::collection($portfolio->categories()->get());
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $name = $request->string('name')->toString();
        $slug = $request->input('slug') ?: Str::slug($name);

        if ($portfolio->categories()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $nextPosition = ((int) $portfolio->categories()->max('position')) + 1;

        $category = Category::create([
            'portfolio_id' => $portfolio->id,
            'name' => $name,
            'slug' => $slug,
            'position' => $nextPosition,
        ]);

        return (new CategoryResource($category))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateCategoryRequest $request, Category $category): CategoryResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        abort_unless($category->portfolio_id === $portfolio->id, 403);

        $category->update($request->validated());

        return new CategoryResource($category->fresh());
    }

    public function destroy(Request $request, Category $category): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        abort_unless($category->portfolio_id === $portfolio->id, 403);

        $category->delete();

        return response()->json(null, 204);
    }

    public function reorder(Request $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validate([
            'order' => ['required', 'array', 'min:1'],
            'order.*' => ['required', 'integer'],
        ]);

        foreach (array_values($validated['order']) as $position => $id) {
            Category::where('portfolio_id', $portfolio->id)
                ->where('id', $id)
                ->update(['position' => $position]);
        }

        return response()->json(['data' => ['message' => 'Categories reordered.']]);
    }
}
