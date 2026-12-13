<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ProjectResource extends ApiResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'ulid' => $this->ulid,
            'type' => $this->type->value,
            'title' => $this->title,
            'slug' => $this->slug,
            'summary' => $this->summary,
            'description' => $this->description,
            'client_name' => $this->client_name,
            'role' => $this->role,
            'year' => $this->year,
            'tools' => $this->tools ?? [],
            'video_provider' => $this->video_provider?->value,
            'video_url' => $this->video_url,
            'is_featured' => (bool) $this->is_featured,
            'is_published' => (bool) $this->is_published,
            'position' => $this->position,
            'views_count' => $this->views_count,
            'category' => $this->whenLoaded('category', fn () => $this->category ? new CategoryResource($this->category) : null),
            'cover' => $this->whenLoaded('coverMedia', fn () => $this->coverMedia ? new MediaAssetResource($this->coverMedia) : null),
            'preview' => $this->whenLoaded('previewMedia', fn () => $this->previewMedia ? new MediaAssetResource($this->previewMedia) : null),
            'tags' => $this->whenLoaded('tags', fn () => TagResource::collection($this->tags)),
            'media_items' => $this->whenLoaded('mediaItems', fn () => ProjectMediaResource::collection($this->mediaItems)),
            'before_after_pairs' => $this->whenLoaded('beforeAfterPairs', fn () => BeforeAfterPairResource::collection($this->beforeAfterPairs)),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
