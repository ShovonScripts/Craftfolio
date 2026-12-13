<?php

use App\Models\Portfolio;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\NicheSeeder;
use Database\Seeders\ThemeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('lists available niche starter packs and applies a pack to owner portfolio', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->getJson('/api/v1/portfolio/presets')
        ->assertOk()
        ->assertJsonCount(6, 'data')
        ->assertJsonPath('data.0.key', 'video_editor');

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio/apply-preset', [
            'preset' => 'video_editor',
            'replace' => false,
        ])
        ->assertOk()
        ->assertJsonPath('data.applied_preset', 'video_editor')
        ->assertJsonPath('data.counts.projects', 3)
        ->assertJsonPath('data.counts.services', 3)
        ->assertJsonPath('data.counts.testimonials', 2);

    $portfolio = Portfolio::firstOrFail();
    expect($portfolio->projects()->count())->toBe(3)
        ->and($portfolio->categories()->count())->toBe(3)
        ->and($portfolio->services()->count())->toBe(3)
        ->and($portfolio->testimonials()->count())->toBe(2)
        ->and($portfolio->clients()->count())->toBe(3)
        ->and($portfolio->skills()->count())->toBe(5)
        ->and($portfolio->socialLinks()->count())->toBe(3);

    // Replace with graphic_designer pack
    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio/apply-preset', [
            'preset' => 'graphic_designer',
            'replace' => true,
        ])
        ->assertOk()
        ->assertJsonPath('data.applied_preset', 'graphic_designer')
        ->assertJsonPath('data.counts.projects', 3);

    expect($portfolio->projects()->pluck('slug')->all())
        ->toContain('monolith-coffee-identity')
        ->not->toContain('aura-midnight-motion');
});

it('populates starter pack during initial portfolio setup when requested', function () {
    $this->seed([NicheSeeder::class, ThemeSeeder::class]);
    $user = User::factory()->create();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio', [
            'niche' => 'graphic_designer',
            'theme' => 'studio',
            'display_name' => 'Elena Vance',
            'include_starter_pack' => true,
        ])
        ->assertCreated();

    $portfolio = Portfolio::firstOrFail();
    expect($portfolio->projects()->count())->toBe(3)
        ->and($portfolio->services()->count())->toBe(3);
});

it('seeds starter pack via craftfolio:setup --with-starter-pack', function () {
    $this->artisan('craftfolio:setup', [
        '--name' => 'Jordan Cole',
        '--email' => 'jordan@example.com',
        '--password' => 'SecretPass123!',
        '--niche' => 'video_editor',
        '--theme' => 'noir',
        '--with-starter-pack' => true,
    ])->assertSuccessful();

    $portfolio = Portfolio::firstOrFail();
    expect($portfolio->projects()->count())->toBe(3)
        ->and($portfolio->skills()->count())->toBe(5);
});

it('provisions new niches added via seeders and config with starter packs', function (string $nicheKey, string $expectedSlug) {
    $this->artisan('craftfolio:setup', [
        '--name' => 'Creative Studio',
        '--email' => "{$nicheKey}@example.com",
        '--password' => 'SecretPass123!',
        '--niche' => $nicheKey,
        '--theme' => 'noir',
        '--with-starter-pack' => true,
    ])->assertSuccessful();

    $portfolio = Portfolio::with(['niche', 'projects'])->firstOrFail();
    expect($portfolio->niche->key)->toBe($nicheKey)
        ->and($portfolio->projects->pluck('slug')->all())->toContain($expectedSlug);
})->with([
    'photographer' => ['photographer', 'solstice-autumn-lookbook'],
    'motion_designer' => ['motion_designer', 'pulse-os-keynote-film'],
    'ui_ux_designer' => ['ui_ux_designer', 'ledgerly-treasury-redesign'],
    '3d_artist' => ['3d_artist', 'chrono-titanium-lookdev'],
]);
