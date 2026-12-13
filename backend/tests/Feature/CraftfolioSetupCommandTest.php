<?php

use App\Models\Portfolio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

it('provisions owner, portfolio, and niche sections via cli options', function () {
    $this->artisan('craftfolio:setup', [
        '--name' => 'Maya Lin',
        '--email' => 'maya@example.com',
        '--password' => 'secret1234',
        '--niche' => 'graphic_designer',
        '--theme' => 'studio',
    ])->assertSuccessful();

    $user = User::firstOrFail();
    $portfolio = Portfolio::with(['niche', 'theme', 'sections'])->firstOrFail();

    expect($user->name)->toBe('Maya Lin')
        ->and($user->email)->toBe('maya@example.com')
        ->and(Hash::check('secret1234', $user->password))->toBeTrue()
        ->and($portfolio->niche->key)->toBe('graphic_designer')
        ->and($portfolio->theme->key)->toBe('studio')
        ->and($portfolio->sections)->toHaveCount(8);
});

it('refuses to overwrite existing portfolio without force flag', function () {
    $this->artisan('craftfolio:setup', [
        '--name' => 'First Owner',
        '--email' => 'first@example.com',
        '--password' => 'secret1234',
        '--niche' => 'video_editor',
        '--theme' => 'noir',
    ])->assertSuccessful();

    $this->artisan('craftfolio:setup', [
        '--name' => 'Second Owner',
        '--email' => 'second@example.com',
        '--password' => 'secret1234',
        '--niche' => 'graphic_designer',
        '--theme' => 'neon',
    ])->assertFailed();

    expect(User::firstOrFail()->email)->toBe('first@example.com');
});

it('updates existing owner and portfolio when force flag is passed', function () {
    $this->artisan('craftfolio:setup', [
        '--name' => 'First Owner',
        '--email' => 'first@example.com',
        '--password' => 'secret1234',
        '--niche' => 'video_editor',
        '--theme' => 'noir',
    ])->assertSuccessful();

    $this->artisan('craftfolio:setup', [
        '--name' => 'Updated Owner',
        '--email' => 'updated@example.com',
        '--password' => 'newpass1234',
        '--niche' => 'video_editor',
        '--theme' => 'neon',
        '--force' => true,
    ])->assertSuccessful();

    $portfolio = Portfolio::with(['user', 'theme'])->firstOrFail();

    expect(User::count())->toBe(1)
        ->and($portfolio->user->email)->toBe('updated@example.com')
        ->and($portfolio->display_name)->toBe('Updated Owner')
        ->and($portfolio->theme->key)->toBe('neon');
});
