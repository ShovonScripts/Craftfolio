<?php

namespace App\Http\Requests\Project;

use App\Enums\ProjectType;
use App\Enums\VideoProvider;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $portfolioId = $this->user()?->portfolio?->id;
        $project = $this->route('project');

        return [
            'type' => ['sometimes', Rule::enum(ProjectType::class)],
            'title' => ['sometimes', 'string', 'max:160'],
            'slug' => [
                'sometimes',
                'string',
                'max:180',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('projects', 'slug')
                    ->where('portfolio_id', $portfolioId)
                    ->ignore($project?->id),
            ],
            'category_id' => [
                'nullable',
                'integer',
                Rule::exists('categories', 'id')->where('portfolio_id', $portfolioId),
            ],
            'summary' => ['nullable', 'string', 'max:300'],
            'description' => ['nullable', 'string'],
            'client_name' => ['nullable', 'string', 'max:120'],
            'role' => ['nullable', 'string', 'max:120'],
            'year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'tools' => ['nullable', 'array'],
            'tools.*' => ['string', 'max:60'],
            'video_provider' => ['nullable', Rule::enum(VideoProvider::class)],
            'video_url' => ['nullable', 'url', 'max:500'],
            'cover_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'preview_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'tag_ids' => ['sometimes', 'array'],
            'tag_ids.*' => [
                'integer',
                Rule::exists('tags', 'id')->where('portfolio_id', $portfolioId),
            ],
            'is_featured' => ['sometimes', 'boolean'],
            'is_published' => ['sometimes', 'boolean'],
        ];
    }
}
