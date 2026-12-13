<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class PortfolioResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'ulid' => $this->ulid,
            'display_name' => $this->display_name,
            'headline' => $this->headline,
            'bio' => $this->bio,
            'location' => $this->location,
            'email_public' => $this->email_public,
            'phone_public' => $this->phone_public,
            'availability' => $this->availability?->value ?? 'available',
            'showreel_url' => $this->showreel_url,
            'settings' => $this->settings ?? [],
            'seo' => $this->seo ?? [],
            'is_published' => (bool) $this->is_published,
            'published_at' => $this->published_at?->toIso8601String(),
            'niche' => $this->whenLoaded('niche', fn () => new NicheResource($this->niche)),
            'theme' => $this->whenLoaded('theme', fn () => new ThemeResource($this->theme)),
            'avatar' => $this->whenLoaded('avatarMedia', fn () => $this->avatarMedia ? new MediaAssetResource($this->avatarMedia) : null),
            'showreel_media' => $this->whenLoaded('showreelMedia', fn () => $this->showreelMedia ? new MediaAssetResource($this->showreelMedia) : null),
            'sections' => $this->whenLoaded('sections', fn () => SectionResource::collection($this->sections)),
        ];
    }
}
