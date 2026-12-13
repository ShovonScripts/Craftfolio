<?php

use App\Models\Portfolio;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

dataset('portfolio_items', [
    'services' => [
        'services',
        ['title' => 'Commercial Editing', 'price_from' => 1500, 'currency' => 'USD'],
        ['title' => 'Color Grading'],
    ],
    'testimonials' => [
        'testimonials',
        ['author_name' => 'Jane Doe', 'quote' => 'Amazing work!', 'rating' => 5],
        ['author_name' => 'Jane Smith'],
    ],
    'clients' => [
        'clients',
        ['name' => 'Aura Studio', 'url' => 'https://aura.example.com'],
        ['name' => 'Aura Labs'],
    ],
    'skills' => [
        'skills',
        ['name' => 'DaVinci Resolve', 'level' => 95, 'group' => 'Software'],
        ['name' => 'Premiere Pro'],
    ],
    'social-links' => [
        'social-links',
        ['platform' => 'vimeo', 'url' => 'https://vimeo.com/example'],
        ['platform' => 'youtube'],
    ],
]);

it('performs crud and reorder on portfolio content resources', function (
    string $resource,
    array $createPayload,
    array $updatePayload,
) {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $first = $this->actingAs($user, 'web')
        ->postJson("/api/v1/{$resource}", $createPayload)
        ->assertCreated();

    $second = $this->actingAs($user, 'web')
        ->postJson("/api/v1/{$resource}", $createPayload)
        ->assertCreated();

    $id1 = $first->json('data.id');
    $id2 = $second->json('data.id');

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/{$resource}")
        ->assertOk()
        ->assertJsonCount(2, 'data');

    $this->actingAs($user, 'web')
        ->putJson("/api/v1/{$resource}/reorder", ['order' => [$id2, $id1]])
        ->assertOk();

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/{$resource}")
        ->assertOk()
        ->assertJsonPath('data.0.id', $id2)
        ->assertJsonPath('data.1.id', $id1);

    $this->actingAs($user, 'web')
        ->patchJson("/api/v1/{$resource}/{$id1}", $updatePayload)
        ->assertOk();

    $this->actingAs($user, 'web')
        ->deleteJson("/api/v1/{$resource}/{$id2}")
        ->assertNoContent();

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/{$resource}")
        ->assertOk()
        ->assertJsonCount(1, 'data');
})->with('portfolio_items');

it('forbids modifying another portfolio item', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::firstOrFail();
    $otherPortfolio = Portfolio::factory()->create();

    $otherService = Service::create([
        'portfolio_id' => $otherPortfolio->id,
        'title' => 'Other Service',
    ]);

    $this->actingAs($owner, 'web')
        ->patchJson("/api/v1/services/{$otherService->id}", ['title' => 'Hijack'])
        ->assertForbidden();

    $this->actingAs($owner, 'web')
        ->deleteJson("/api/v1/services/{$otherService->id}")
        ->assertForbidden();
});
