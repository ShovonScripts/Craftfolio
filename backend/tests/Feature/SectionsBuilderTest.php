<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('lists and updates portfolio sections order, visibility, and content', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->getJson('/api/v1/portfolio/sections')
        ->assertOk()
        ->assertJsonCount(9, 'data')
        ->assertJsonPath('data.0.type', 'hero');

    $this->actingAs($user, 'web')
        ->putJson('/api/v1/portfolio/sections', [
            'sections' => [
                [
                    'type' => 'hero',
                    'position' => 0,
                    'is_visible' => true,
                    'content' => ['heading' => 'Cutting Stories That Move'],
                ],
                [
                    'type' => 'work',
                    'position' => 1,
                    'is_visible' => true,
                    'content' => ['heading' => 'Selected Work'],
                ],
                [
                    'type' => 'showreel',
                    'position' => 2,
                    'is_visible' => false,
                    'content' => [],
                ],
                [
                    'type' => 'featured',
                    'position' => 3,
                    'is_visible' => true,
                    'content' => [],
                ],
            ],
        ])
        ->assertOk()
        ->assertJsonPath('data.0.content.heading', 'Cutting Stories That Move')
        ->assertJsonPath('data.1.type', 'work')
        ->assertJsonPath('data.2.is_visible', false);
});

it('rejects duplicate or invalid section types', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->putJson('/api/v1/portfolio/sections', [
            'sections' => [
                ['type' => 'hero', 'position' => 0, 'is_visible' => true],
                ['type' => 'hero', 'position' => 1, 'is_visible' => true],
            ],
        ])
        ->assertUnprocessable();

    $this->actingAs($user, 'web')
        ->putJson('/api/v1/portfolio/sections', [
            'sections' => [
                ['type' => 'unknown_section', 'position' => 0, 'is_visible' => true],
            ],
        ])
        ->assertUnprocessable();
});
