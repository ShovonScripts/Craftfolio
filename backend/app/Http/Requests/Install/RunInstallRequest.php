<?php

namespace App\Http\Requests\Install;

use Illuminate\Foundation\Http\FormRequest;

class RunInstallRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
            'niche' => ['required', 'string', 'max:64'],
            'theme' => ['required', 'string', 'max:64'],
            'headline' => ['nullable', 'string', 'max:160'],
            'publish' => ['nullable', 'boolean'],
            'include_starter_pack' => ['nullable', 'boolean'],
            'app_url' => ['nullable', 'url', 'max:255'],
            'frontend_url' => ['nullable', 'url', 'max:255'],
            'revalidate_secret' => ['nullable', 'string', 'min:8', 'max:128'],
            'db' => ['nullable', 'array'],
            'db.host' => ['required_with:db', 'string', 'max:255'],
            'db.port' => ['required_with:db', 'integer', 'min:1', 'max:65535'],
            'db.database' => ['required_with:db', 'string', 'max:128'],
            'db.username' => ['required_with:db', 'string', 'max:128'],
            'db.password' => ['nullable', 'string', 'max:255'],
            'db.collation' => ['nullable', 'string', 'regex:/^[a-z0-9_]+$/i', 'max:64'],
            'mail' => ['nullable', 'array'],
            'mail.host' => ['nullable', 'string', 'max:255'],
            'mail.port' => ['nullable', 'integer', 'min:1', 'max:65535'],
            'mail.username' => ['nullable', 'string', 'max:190'],
            'mail.password' => ['nullable', 'string', 'max:255'],
            'mail.encryption' => ['nullable', 'in:tls,ssl,smtps,null'],
            'mail.from_address' => ['nullable', 'email', 'max:190'],
        ];
    }
}
