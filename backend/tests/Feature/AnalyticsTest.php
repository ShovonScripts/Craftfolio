<?php

use App\Enums\ProjectType;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('records public analytics events and returns owner summary and top projects', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();
    $portfolio = $user->portfolio;
    $portfolio->update(['is_published' => true, 'published_at' => now()]);

    $project = Project::create([
        'portfolio_id' => $portfolio->id,
        'type' => ProjectType::Video,
        'title' => 'Aura Film',
        'slug' => 'aura-film',
        'is_published' => true,
        'position' => 0,
    ]);

    $this->postJson('/api/v1/public/portfolio/events', [
        'type' => 'page_view',
    ])->assertAccepted();

    $this->postJson('/api/v1/public/portfolio/events', [
        'type' => 'project_view',
        'project_slug' => 'aura-film',
    ])->assertAccepted();

    $this->postJson('/api/v1/public/portfolio/events', [
        'type' => 'project_view',
        'project_slug' => 'aura-film',
    ])->assertAccepted();

    expect($project->fresh()->views_count)->toBe(2);

    $this->actingAs($user, 'web')
        ->getJson('/api/v1/analytics/summary?range=30d')
        ->assertOk()
        ->assertJsonPath('data.range', '30d')
        ->assertJsonPath('data.totals.page_views', 1)
        ->assertJsonPath('data.totals.project_views', 2)
        ->assertJsonPath('data.totals.unique_visitors', 1);

    $this->actingAs($user, 'web')
        ->getJson('/api/v1/analytics/top-projects?range=30d')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.slug', 'aura-film')
        ->assertJsonPath('data.0.views', 2);
});

it('rejects invalid event types and unpublished portfolios', function () {
    $this->seed(DatabaseSeeder::class);

    $this->postJson('/api/v1/public/portfolio/events', [
        'type' => 'page_view',
    ])->assertNotFound();

    $user = User::firstOrFail();
    $user->portfolio->update(['is_published' => true]);

    $this->postJson('/api/v1/public/portfolio/events', [
        'type' => 'invalid_event',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['type']);
});
