<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AttachProjectMediaRequest extends FormRequest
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

        return [
            'media_id' => [
                'required',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'caption' => ['nullable', 'string', 'max:300'],
        ];
    }
}
