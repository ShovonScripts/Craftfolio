<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\AnalyticsEventType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreAnalyticsEventRequest;
use App\Models\Portfolio;
use App\Services\AnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnalyticsController extends Controller
{
    public function __construct(private readonly AnalyticsService $analyticsService) {}

    public function record(StoreAnalyticsEventRequest $request): JsonResponse
    {
        $portfolio = Portfolio::query()->where('is_published', true)->firstOrFail();

        $this->analyticsService->recordEvent(
            $portfolio,
            AnalyticsEventType::from($request->string('type')->toString()),
            $request,
            $request->input('project_slug')
        );

        return response()->json([
            'data' => ['recorded' => true],
        ], 202);
    }

    public function summary(Request $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $range = $request->string('range', '30d')->toString();

        return response()->json([
            'data' => $this->analyticsService->summary($portfolio, $range),
        ]);
    }

    public function topProjects(Request $request): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $range = $request->string('range', '30d')->toString();

        return response()->json([
            'data' => $this->analyticsService->topProjects($portfolio, $range),
        ]);
    }
}
