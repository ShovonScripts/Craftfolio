<?php

namespace App\Http\Requests\Media;

use Illuminate\Foundation\Http\FormRequest;

class OEmbedRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'url' => ['required', 'url', 'max:500'],
        ];
    }
}
