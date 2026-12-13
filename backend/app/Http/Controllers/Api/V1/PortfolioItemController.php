<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Jobs\RevalidateFrontend;
use App\Models\MediaAsset;
use App\Models\Portfolio;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Shared CRUD and reorder logic for portfolio-owned ordered items.
 */
abstract class PortfolioItemController extends Controller
{
    /**
     * @return class-string<Model>
     */
    abstract protected function modelClass(): string;

    /**
     * @return class-string<JsonResource>
     */
    abstract protected function resourceClass(): string;

    /**
     * @return array<string, array<int, mixed>>
     */
    abstract protected function storeRules(Portfolio $portfolio): array;

    /**
     * @return array<string, array<int, mixed>>
     */
    abstract protected function updateRules(Portfolio $portfolio): array;

    /**
     * @return array<int, string>
     */
    protected function relations(): array
    {
        return [];
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $model = $this->modelClass();
        $resource = $this->resourceClass();

        $items = $model::query()
            ->where('portfolio_id', $portfolio->id)
            ->with($this->relations())
            ->orderBy('position')
            ->get();

        return $resource::collection($items);
    }

    public function store(Request $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validate($this->storeRules($portfolio));
        $attributes = $this->prepareAttributes($portfolio, $validated);

        $model = $this->modelClass();
        $resource = $this->resourceClass();

        $nextPosition = ((int) $model::where('portfolio_id', $portfolio->id)->max('position')) + 1;

        $item = $model::create(array_merge($attributes, [
            'portfolio_id' => $portfolio->id,
            'position' => $attributes['position'] ?? $nextPosition,
        ]));

        RevalidateFrontend::dispatch(['portfolio']);

        return (new $resource($item->load($this->relations())))
            ->response()
            ->setStatusCode(201);
    }

    public function update(Request $request, int $id): JsonResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $model = $this->modelClass();
        $resource = $this->resourceClass();

        $item = $model::findOrFail($id);
        abort_unless((int) $item->portfolio_id === $portfolio->id, 403);

        $validated = $request->validate($this->updateRules($portfolio));
        $item->update($this->prepareAttributes($portfolio, $validated));

        RevalidateFrontend::dispatch(['portfolio']);

        return new $resource($item->fresh($this->relations()));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $model = $this->modelClass();

        $item = $model::findOrFail($id);
        abort_unless((int) $item->portfolio_id === $portfolio->id, 403);

        $item->delete();

        RevalidateFrontend::dispatch(['portfolio']);

        return response()->json(null, 204);
    }

    public function reorder(Request $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validate([
            'order' => ['required', 'array', 'min:1'],
            'order.*' => ['required', 'integer'],
        ]);

        $model = $this->modelClass();

        foreach (array_values($validated['order']) as $position => $id) {
            $model::where('portfolio_id', $portfolio->id)
                ->where('id', $id)
                ->update(['position' => $position]);
        }

        RevalidateFrontend::dispatch(['portfolio']);

        return response()->json(['data' => ['message' => 'Items reordered.']]);
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    protected function prepareAttributes(Portfolio $portfolio, array $validated): array
    {
        return $validated;
    }

    protected function resolveMediaId(Portfolio $portfolio, ?string $ulid): ?int
    {
        if (! $ulid) {
            return null;
        }

        return MediaAsset::where('portfolio_id', $portfolio->id)
            ->where('ulid', $ulid)
            ->value('id');
    }
}
