<?php

namespace App\Http\Requests\Portfolio;

use App\Enums\SectionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSectionsRequest extends FormRequest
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
            'sections' => ['required', 'array', 'min:1'],
            'sections.*.type' => ['required', 'distinct', Rule::enum(SectionType::class)],
            'sections.*.position' => ['required', 'integer', 'min:0'],
            'sections.*.is_visible' => ['required', 'boolean'],
            'sections.*.content' => ['nullable', 'array'],
        ];
    }
}
