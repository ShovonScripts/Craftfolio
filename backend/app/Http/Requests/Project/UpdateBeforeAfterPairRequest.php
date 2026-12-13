<?php

namespace App\Http\Requests\Project;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBeforeAfterPairRequest extends FormRequest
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
            'before_media_ulid' => [
                'sometimes',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'after_media_ulid' => [
                'sometimes',
                'string',
                Rule::exists('media_assets', 'ulid')->where('portfolio_id', $portfolioId),
            ],
            'label_before' => ['sometimes', 'string', 'max:60'],
            'label_after' => ['sometimes', 'string', 'max:60'],
            'position' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}
