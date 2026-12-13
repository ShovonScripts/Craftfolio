<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;

uses(RefreshDatabase::class);

it('logs in owner and returns me summary', function () {
    $this->seed(DatabaseSeeder::class);

    $response = $this->postJson('/api/v1/auth/login', [
        'email' => 'owner@craftfolio.local',
        'password' => 'password',
    ]);

    $response->assertOk()
        ->assertJsonPath('data.user.email', 'owner@craftfolio.local')
        ->assertJsonPath('data.portfolio.niche', 'video_editor')
        ->assertJsonPath('data.portfolio.theme', 'noir');
});

it('rejects invalid login credentials', function () {
    $this->seed(DatabaseSeeder::class);

    $response = $this->postJson('/api/v1/auth/login', [
        'email' => 'owner@craftfolio.local',
        'password' => 'wrong-password',
    ]);

    $response->assertUnprocessable()
        ->assertJsonValidationErrors(['email']);
});

it('requires auth for /me and /auth/logout', function () {
    $this->getJson('/api/v1/me')->assertUnauthorized();
    $this->postJson('/api/v1/auth/logout')->assertUnauthorized();
});

it('allows authenticated owner to fetch /me and logout', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->getJson('/api/v1/me')
        ->assertOk()
        ->assertJsonPath('data.user.ulid', $user->ulid);

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/auth/logout')
        ->assertOk();
});

it('sends password reset link and resets password', function () {
    Notification::fake();
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->postJson('/api/v1/auth/forgot-password', [
        'email' => $user->email,
    ])->assertOk();

    Notification::assertSentTo($user, ResetPassword::class);

    $token = Password::createToken($user);

    $this->postJson('/api/v1/auth/reset-password', [
        'token' => $token,
        'email' => $user->email,
        'password' => 'new-secure-pass',
        'password_confirmation' => 'new-secure-pass',
    ])->assertOk();

    expect(Hash::check('new-secure-pass', $user->fresh()->password))->toBeTrue();
});

it('does not expose a public registration endpoint', function () {
    $this->postJson('/api/v1/auth/register', [
        'name' => 'Attacker',
        'email' => 'attacker@example.com',
        'password' => 'password123',
    ])->assertNotFound();
});

it('allows authenticated owner to change password with valid current password', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->patchJson('/api/v1/auth/password', [
            'current_password' => 'wrong-pass',
            'password' => 'updated-secret-99',
            'password_confirmation' => 'updated-secret-99',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['current_password']);

    $this->actingAs($user, 'web')
        ->patchJson('/api/v1/auth/password', [
            'current_password' => 'password',
            'password' => 'updated-secret-99',
            'password_confirmation' => 'updated-secret-99',
        ])
        ->assertOk();

    expect(Hash::check('updated-secret-99', $user->fresh()->password))->toBeTrue();
});
