<?php

namespace App\Http\Requests\Portfolio;

use App\Enums\AvailabilityStatus;
use App\Models\Portfolio;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePortfolioRequest extends FormRequest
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
        $portfolioId = Portfolio::where('user_id', $this->user()?->id)->value('id');

        return [
            'niche' => ['sometimes', 'string', Rule::exists('niches', 'key')],
            'theme' => ['sometimes', 'string', Rule::exists('themes', 'key')->where('is_active', true)],
            'display_name' => ['sometimes', 'string', 'max:120'],
            'headline' => ['nullable', 'string', 'max:160'],
            'bio' => ['nullable', 'string', 'max:5000'],
            'location' => ['nullable', 'string', 'max:120'],
            'email_public' => ['nullable', 'email', 'max:190'],
            'phone_public' => ['nullable', 'string', 'max:40'],
            'availability' => ['sometimes', Rule::enum(AvailabilityStatus::class)],
            'showreel_url' => ['nullable', 'url', 'max:500'],
            'avatar_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'showreel_media_ulid' => [
                'nullable',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'settings' => ['sometimes', 'array'],
            'settings.sound_profile' => ['sometimes', 'string', Rule::in(['off', 'drop', 'tactile'])],
            'settings.cv_url' => ['nullable', 'url', 'max:500'],
            'settings.cv_label' => ['nullable', 'string', 'max:60'],
            'settings.whatsapp' => ['nullable', 'string', 'max:30'],
            'seo' => ['sometimes', 'array'],
            'seo.title' => ['nullable', 'string', 'max:120'],
            'seo.description' => ['nullable', 'string', 'max:320'],
            'seo.favicon_url' => ['nullable', 'url', 'max:500'],
        ];
    }
}
