<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Media\OEmbedRequest;
use App\Http\Requests\Media\StoreMediaRequest;
use App\Http\Resources\MediaAssetResource;
use App\Models\MediaAsset;
use App\Services\MediaService;
use App\Services\OEmbedService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class MediaController extends Controller
{
    public function __construct(
        private readonly MediaService $mediaService,
        private readonly OEmbedService $oEmbedService,
    ) {}

    public function sign(Request $request): JsonResponse
    {
        $request->user()->portfolio()->firstOrFail();

        return response()->json([
            'data' => $this->mediaService->signUpload(),
        ]);
    }

    public function store(StoreMediaRequest $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        $asset = $this->mediaService->storeUpload(
            $portfolio,
            $request->file('file'),
            $request->validated()
        );

        return (new MediaAssetResource($asset))
            ->response()
            ->setStatusCode(201);
    }

    public function show(MediaAsset $mediaAsset): MediaAssetResource
    {
        Gate::authorize('view', $mediaAsset);

        return new MediaAssetResource($mediaAsset);
    }

    public function destroy(MediaAsset $mediaAsset): JsonResponse
    {
        Gate::authorize('delete', $mediaAsset);

        $this->mediaService->deleteAsset($mediaAsset);

        return response()->json(null, 204);
    }

    public function oembed(OEmbedRequest $request): JsonResponse
    {
        return response()->json([
            'data' => $this->oEmbedService->resolve($request->string('url')->toString()),
        ]);
    }
}
