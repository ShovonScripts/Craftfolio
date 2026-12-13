<?php

namespace App\Http\Requests\Portfolio;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePortfolioRequest extends FormRequest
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
        return [
            'niche' => ['required', 'string', Rule::exists('niches', 'key')],
            'theme' => ['required', 'string', Rule::exists('themes', 'key')->where('is_active', true)],
            'display_name' => ['required', 'string', 'max:120'],
            'headline' => ['nullable', 'string', 'max:160'],
            'bio' => ['nullable', 'string', 'max:5000'],
            'location' => ['nullable', 'string', 'max:120'],
            'email_public' => ['nullable', 'email', 'max:190'],
            'include_starter_pack' => ['nullable', 'boolean'],
        ];
    }
}
