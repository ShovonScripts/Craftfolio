<?php

namespace App\Http\Requests\Portfolio;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ApplyPresetRequest extends FormRequest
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
        $validPresets = array_keys(config('craftfolio_presets', []));

        return [
            'preset' => ['nullable', 'string', Rule::in($validPresets)],
            'replace' => ['nullable', 'boolean'],
        ];
    }
}
