<?php

use App\Models\Portfolio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\File;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->lockPath = sys_get_temp_dir().'/craftfolio-test-'.uniqid().'.installed';
    Config::set('services.installer.lock_path', $this->lockPath);
});

afterEach(function () {
    if (isset($this->lockPath) && File::exists($this->lockPath)) {
        File::delete($this->lockPath);
    }
});

it('renders web installer page even when app key is empty', function () {
    Config::set('app.key', '');

    $this->get('/install')
        ->assertOk()
        ->assertSee('cPanel Web Installer');
});

it('returns installer status, server requirements, and catalog options before install', function () {
    $this->getJson('/api/v1/install/status')
        ->assertOk()
        ->assertJsonPath('data.installed', false)
        ->assertJsonStructure([
            'data' => [
                'installed',
                'requirements' => ['php_version', 'php_ok', 'extensions', 'permissions', 'all_passed'],
                'niches',
                'themes',
            ],
        ]);
});

it('validates database test payload and rejects bad credentials', function () {
    $this->postJson('/api/v1/install/test-db', [
        'host' => '127.0.0.1',
        'port' => 3306,
        'database' => 'nonexistent_db_craftfolio_xyz',
        'username' => 'invalid_user_xyz',
        'password' => 'wrong',
    ])->assertStatus(422);
});

it('runs web installation once, provisions portfolio, and locks installer afterward', function () {
    $response = $this->postJson('/api/v1/install/run', [
        'name' => 'Maya Lin',
        'email' => 'maya@example.com',
        'password' => 'StrongPass123!',
        'niche' => 'graphic_designer',
        'theme' => 'studio',
        'headline' => 'Visual Brand Director',
        'publish' => true,
        'app_url' => 'https://api.mayalin.com',
        'frontend_url' => 'https://mayalin.com',
        'revalidate_secret' => 'super-secret-token-123',
    ]);

    $response->assertCreated()
        ->assertJsonPath('data.installed', true)
        ->assertJsonPath('data.portfolio.display_name', 'Maya Lin')
        ->assertJsonPath('data.portfolio.niche.key', 'graphic_designer')
        ->assertJsonPath('data.portfolio.theme.key', 'studio')
        ->assertJsonPath('data.portfolio.is_published', true);

    expect($response->json('data.frontend_env'))
        ->toContain('NEXT_PUBLIC_API_URL=https://api.mayalin.com')
        ->toContain('NEXT_PUBLIC_SITE_URL=https://mayalin.com')
        ->toContain('REVALIDATE_SECRET=super-secret-token-123')
        ->and(File::exists($this->lockPath))->toBeTrue()
        ->and(User::count())->toBe(1)
        ->and(Portfolio::firstOrFail()->sections)->toHaveCount(8);

    // Subsequent status & install attempts are locked
    $this->getJson('/api/v1/install/status')
        ->assertOk()
        ->assertJsonPath('data.installed', true);

    $this->postJson('/api/v1/install/run', [
        'name' => 'Attacker',
        'email' => 'attacker@example.com',
        'password' => 'StrongPass123!',
        'niche' => 'video_editor',
        'theme' => 'noir',
    ])->assertForbidden();

    $this->postJson('/api/v1/install/test-db', [
        'host' => '127.0.0.1',
        'port' => 3306,
        'database' => 'craftfolio',
        'username' => 'root',
    ])->assertForbidden();
});
