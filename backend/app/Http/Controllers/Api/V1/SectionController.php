<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Portfolio\UpdateSectionsRequest;
use App\Http\Resources\SectionResource;
use App\Jobs\RevalidateFrontend;
use App\Models\Section;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

class SectionController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        RevalidateFrontend::dispatch(['portfolio']);

        return SectionResource::collection($portfolio->sections()->get());
    }

    public function update(UpdateSectionsRequest $request): AnonymousResourceCollection
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $sections = $request->validated('sections');

        DB::transaction(function () use ($portfolio, $sections): void {
            foreach ($sections as $item) {
                Section::updateOrCreate(
                    [
                        'portfolio_id' => $portfolio->id,
                        'type' => $item['type'],
                    ],
                    [
                        'position' => $item['position'],
                        'is_visible' => $item['is_visible'],
                        'content' => $item['content'] ?? [],
                    ]
                );
            }
        });

        RevalidateFrontend::dispatch(['portfolio']);

        return SectionResource::collection($portfolio->sections()->get());
    }
}
