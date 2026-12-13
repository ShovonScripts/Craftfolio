<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\StoreBeforeAfterPairRequest;
use App\Http\Requests\Project\UpdateBeforeAfterPairRequest;
use App\Http\Resources\BeforeAfterPairResource;
use App\Models\BeforeAfterPair;
use App\Models\MediaAsset;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class BeforeAfterPairController extends Controller
{
    public function store(StoreBeforeAfterPairRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('update', $project);

        $beforeId = MediaAsset::where('portfolio_id', $project->portfolio_id)
            ->where('ulid', $request->string('before_media_ulid')->toString())
            ->value('id');

        $afterId = MediaAsset::where('portfolio_id', $project->portfolio_id)
            ->where('ulid', $request->string('after_media_ulid')->toString())
            ->value('id');

        $nextPosition = $request->integer('position', ((int) $project->beforeAfterPairs()->max('position')) + 1);

        $pair = BeforeAfterPair::create([
            'project_id' => $project->id,
            'before_media_id' => $beforeId,
            'after_media_id' => $afterId,
            'label_before' => $request->input('label_before', 'Before'),
            'label_after' => $request->input('label_after', 'After'),
            'position' => $nextPosition,
        ]);

        return (new BeforeAfterPairResource($pair->load(['beforeMedia', 'afterMedia'])))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateBeforeAfterPairRequest $request, Project $project, BeforeAfterPair $beforeAfterPair): BeforeAfterPairResource
    {
        Gate::authorize('update', $project);
        abort_unless($beforeAfterPair->project_id === $project->id, 404);

        $validated = $request->validated();

        if (isset($validated['before_media_ulid'])) {
            $validated['before_media_id'] = MediaAsset::where('portfolio_id', $project->portfolio_id)
                ->where('ulid', $validated['before_media_ulid'])
                ->value('id');
            unset($validated['before_media_ulid']);
        }

        if (isset($validated['after_media_ulid'])) {
            $validated['after_media_id'] = MediaAsset::where('portfolio_id', $project->portfolio_id)
                ->where('ulid', $validated['after_media_ulid'])
                ->value('id');
            unset($validated['after_media_ulid']);
        }

        $beforeAfterPair->update($validated);

        return new BeforeAfterPairResource($beforeAfterPair->fresh(['beforeMedia', 'afterMedia']));
    }

    public function destroy(Project $project, BeforeAfterPair $beforeAfterPair): JsonResponse
    {
        Gate::authorize('update', $project);
        abort_unless($beforeAfterPair->project_id === $project->id, 404);

        $beforeAfterPair->delete();

        return response()->json(null, 204);
    }
}
