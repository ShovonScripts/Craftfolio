<?php

use App\Models\User;
use Database\Seeders\NicheSeeder;
use Database\Seeders\ThemeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('exposes public niches and active themes', function () {
    $this->seed([NicheSeeder::class, ThemeSeeder::class]);

    $this->getJson('/api/v1/public/niches')
        ->assertOk()
        ->assertJsonCount(6, 'data');

    $this->getJson('/api/v1/public/themes')
        ->assertOk()
        ->assertJsonCount(3, 'data');
});

it('creates initial portfolio for owner without portfolio and rejects duplicate', function () {
    $this->seed([NicheSeeder::class, ThemeSeeder::class]);
    $user = User::factory()->create();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio', [
            'niche' => 'graphic_designer',
            'theme' => 'studio',
            'display_name' => 'Elena Vance',
            'headline' => 'Brand & Identity Designer',
            'location' => 'Berlin, DE',
        ])
        ->assertCreated()
        ->assertJsonPath('data.display_name', 'Elena Vance')
        ->assertJsonPath('data.niche.key', 'graphic_designer')
        ->assertJsonPath('data.theme.key', 'studio')
        ->assertJsonCount(8, 'data.sections');

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio', [
            'niche' => 'video_editor',
            'theme' => 'noir',
            'display_name' => 'Duplicate',
        ])
        ->assertConflict();
});

it('updates owner portfolio profile and theme', function () {
    $this->seed([NicheSeeder::class, ThemeSeeder::class]);
    $user = User::factory()->create();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio', [
            'niche' => 'video_editor',
            'theme' => 'noir',
            'display_name' => 'Alex Mercer',
        ])
        ->assertCreated();

    $this->actingAs($user, 'web')
        ->patchJson('/api/v1/portfolio', [
            'display_name' => 'Alex Mercer Studio',
            'theme' => 'neon',
            'availability' => 'busy',
            'settings' => [
                'sound_profile' => 'tactile',
            ],
        ])
        ->assertOk()
        ->assertJsonPath('data.display_name', 'Alex Mercer Studio')
        ->assertJsonPath('data.theme.key', 'neon')
        ->assertJsonPath('data.availability', 'busy')
        ->assertJsonPath('data.settings.sound_profile', 'tactile');

    $this->actingAs($user, 'web')
        ->patchJson('/api/v1/portfolio', [
            'settings' => [
                'sound_profile' => 'invalid_mode',
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['settings.sound_profile']);

    $this->actingAs($user, 'web')
        ->patchJson('/api/v1/portfolio', [
            'seo' => [
                'title' => 'Alex Mercer — Film Editor',
                'favicon_url' => 'http://localhost:8000/storage/favicon.png',
            ],
        ])
        ->assertOk()
        ->assertJsonPath('data.seo.favicon_url', 'http://localhost:8000/storage/favicon.png');

    $this->actingAs($user, 'web')
        ->patchJson('/api/v1/portfolio', [
            'seo' => [
                'favicon_url' => 'not-a-valid-url',
            ],
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['seo.favicon_url']);
});
