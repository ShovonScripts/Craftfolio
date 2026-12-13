<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\ApplyStarterPackAction;
use App\Enums\AvailabilityStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Portfolio\ApplyPresetRequest;
use App\Http\Requests\Portfolio\StorePortfolioRequest;
use App\Http\Requests\Portfolio\UpdatePortfolioRequest;
use App\Http\Resources\PortfolioResource;
use App\Jobs\RevalidateFrontend;
use App\Models\MediaAsset;
use App\Models\Niche;
use App\Models\Portfolio;
use App\Models\Section;
use App\Models\Theme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PortfolioController extends Controller
{
    public function show(Request $request): PortfolioResource
    {
        $portfolio = $request->user()
            ->portfolio()
            ->with(['niche', 'theme', 'sections', 'avatarMedia', 'showreelMedia'])
            ->firstOrFail();

        return new PortfolioResource($portfolio);
    }

    public function store(StorePortfolioRequest $request, ApplyStarterPackAction $starterPack): JsonResponse|PortfolioResource
    {
        $user = $request->user();

        if ($user->portfolio()->exists()) {
            return response()->json([
                'message' => 'Portfolio is already configured.',
            ], 409);
        }

        $niche = Niche::where('key', $request->string('niche'))->firstOrFail();
        $theme = Theme::where('key', $request->string('theme'))->firstOrFail();

        $portfolio = DB::transaction(function () use ($request, $user, $niche, $theme): Portfolio {
            $portfolio = Portfolio::create([
                'user_id' => $user->id,
                'niche_id' => $niche->id,
                'theme_id' => $theme->id,
                'display_name' => $request->string('display_name')->toString(),
                'headline' => $request->input('headline'),
                'bio' => $request->input('bio'),
                'location' => $request->input('location'),
                'email_public' => $request->input('email_public'),
                'availability' => AvailabilityStatus::Available,
                'settings' => [
                    'accent' => $theme->config['accent'] ?? '#E5B454',
                    'motion_level' => $theme->config['motion_level'] ?? 'full',
                    'custom_cursor' => true,
                    'sound_profile' => 'drop',
                ],
                'seo' => [
                    'title' => "{$request->string('display_name')} — Portfolio",
                    'description' => 'Selected works, case studies, and contact.',
                ],
                'is_published' => false,
            ]);

            foreach ($niche->default_sections as $index => $sectionType) {
                Section::create([
                    'portfolio_id' => $portfolio->id,
                    'type' => $sectionType,
                    'position' => $index,
                    'is_visible' => true,
                    'content' => [],
                ]);
            }

            return $portfolio->load(['niche', 'theme', 'sections']);
        });

        if ($request->boolean('include_starter_pack')) {
            $applied = $starterPack->execute($portfolio, $niche->key, false);
            $portfolio = $applied['portfolio'];
        }

        return (new PortfolioResource($portfolio))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdatePortfolioRequest $request): PortfolioResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validated();

        if (isset($validated['niche'])) {
            $validated['niche_id'] = Niche::where('key', $validated['niche'])->firstOrFail()->id;
            unset($validated['niche']);
        }

        if (isset($validated['theme'])) {
            $validated['theme_id'] = Theme::where('key', $validated['theme'])->firstOrFail()->id;
            unset($validated['theme']);
        }

        if (array_key_exists('avatar_media_ulid', $validated)) {
            $validated['avatar_media_id'] = $validated['avatar_media_ulid']
                ? MediaAsset::where('portfolio_id', $portfolio->id)->where('ulid', $validated['avatar_media_ulid'])->value('id')
                : null;
            unset($validated['avatar_media_ulid']);
        }

        if (array_key_exists('showreel_media_ulid', $validated)) {
            $validated['showreel_media_id'] = $validated['showreel_media_ulid']
                ? MediaAsset::where('portfolio_id', $portfolio->id)->where('ulid', $validated['showreel_media_ulid'])->value('id')
                : null;
            unset($validated['showreel_media_ulid']);
        }

        $portfolio->update($validated);
        RevalidateFrontend::dispatch(['portfolio']);

        return new PortfolioResource($portfolio->fresh(['niche', 'theme', 'sections', 'avatarMedia', 'showreelMedia']));
    }

    public function publish(Request $request): PortfolioResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        $portfolio->update([
            'is_published' => true,
            'published_at' => $portfolio->published_at ?? now(),
        ]);

        RevalidateFrontend::dispatch(['portfolio']);

        return new PortfolioResource($portfolio->fresh(['niche', 'theme', 'sections']));
    }

    public function unpublish(Request $request): PortfolioResource
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();

        $portfolio->update([
            'is_published' => false,
        ]);

        RevalidateFrontend::dispatch(['portfolio']);

        return new PortfolioResource($portfolio->fresh(['niche', 'theme', 'sections']));
    }

    public function presets(ApplyStarterPackAction $starterPack): JsonResponse
    {
        return response()->json([
            'data' => $starterPack->availablePresets(),
        ]);
    }

    public function applyPreset(ApplyPresetRequest $request, ApplyStarterPackAction $starterPack): JsonResponse
    {
        $portfolio = $request->user()->portfolio()->firstOrFail();
        $validated = $request->validated();

        $result = $starterPack->execute(
            $portfolio,
            isset($validated['preset']) ? (string) $validated['preset'] : null,
            (bool) ($validated['replace'] ?? false),
        );

        return response()->json([
            'data' => [
                'applied_preset' => $result['applied_preset'],
                'counts' => $result['counts'],
                'portfolio' => new PortfolioResource($result['portfolio']),
            ],
        ]);
    }
}
