<?php

namespace App\Http\Requests\Install;

use Illuminate\Foundation\Http\FormRequest;

class TestDatabaseRequest extends FormRequest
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
            'host' => ['required', 'string', 'max:255'],
            'port' => ['required', 'integer', 'min:1', 'max:65535'],
            'database' => ['required', 'string', 'max:128'],
            'username' => ['required', 'string', 'max:128'],
            'password' => ['nullable', 'string', 'max:255'],
            'collation' => ['nullable', 'string', 'regex:/^[a-z0-9_]+$/i', 'max:64'],
        ];
    }
}
