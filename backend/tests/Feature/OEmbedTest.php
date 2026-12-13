<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

it('resolves youtube oembed metadata', function () {
    Http::fake([
        'https://www.youtube.com/oembed*' => Http::response([
            'title' => 'Aura Commercial Cut',
            'thumbnail_url' => 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg',
        ], 200),
    ]);

    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media/oembed', [
            'url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ])
        ->assertOk()
        ->assertJsonPath('data.provider', 'youtube')
        ->assertJsonPath('data.title', 'Aura Commercial Cut')
        ->assertJsonPath('data.embed_url', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
        ->assertJsonPath('data.thumbnail_url', 'https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg');
});

it('resolves vimeo oembed metadata', function () {
    Http::fake([
        'https://vimeo.com/api/oembed.json*' => Http::response([
            'title' => 'Director Reel 2026',
            'thumbnail_url' => 'https://i.vimeocdn.com/video/123456_1280.jpg',
        ], 200),
    ]);

    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media/oembed', [
            'url' => 'https://vimeo.com/123456789',
        ])
        ->assertOk()
        ->assertJsonPath('data.provider', 'vimeo')
        ->assertJsonPath('data.title', 'Director Reel 2026')
        ->assertJsonPath('data.embed_url', 'https://player.vimeo.com/video/123456789');
});

it('rejects unsupported video hosts', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media/oembed', [
            'url' => 'https://example.com/video/123',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['url']);
});
