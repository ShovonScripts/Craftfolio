<?php

namespace App\Http\Requests\Media;

use App\Enums\MediaKind;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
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
            'file' => [
                'required_without:path',
                'file',
                'max:51200',
                'mimes:jpg,jpeg,png,webp,gif,mp4,webm,pdf',
            ],
            'path' => ['required_without:file', 'string', 'max:500'],
            'original_name' => ['sometimes', 'string', 'max:255'],
            'mime' => ['sometimes', 'string', 'max:120'],
            'size_bytes' => ['sometimes', 'integer', 'min:0'],
            'kind' => ['nullable', Rule::enum(MediaKind::class)],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ];
    }
}
