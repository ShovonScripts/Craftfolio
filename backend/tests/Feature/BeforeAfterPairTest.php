<?php

use App\Enums\MediaKind;
use App\Enums\MediaStatus;
use App\Models\MediaAsset;
use App\Models\Portfolio;
use App\Models\Project;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('creates, updates, and deletes before-after pairs on a project', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();
    $portfolio = $user->portfolio;

    $before = MediaAsset::create([
        'portfolio_id' => $portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/raw.jpg',
        'original_name' => 'raw.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 1000,
        'status' => MediaStatus::Ready,
    ]);

    $after = MediaAsset::create([
        'portfolio_id' => $portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/graded.jpg',
        'original_name' => 'graded.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 1000,
        'status' => MediaStatus::Ready,
    ]);

    $project = Project::factory()->create(['portfolio_id' => $portfolio->id]);

    $createRes = $this->actingAs($user, 'web')
        ->postJson("/api/v1/projects/{$project->ulid}/before-after", [
            'before_media_ulid' => $before->ulid,
            'after_media_ulid' => $after->ulid,
            'label_before' => 'Log C',
            'label_after' => 'Rec.709',
        ])
        ->assertCreated()
        ->assertJsonPath('data.label_before', 'Log C')
        ->assertJsonPath('data.label_after', 'Rec.709')
        ->assertJsonPath('data.before_media.ulid', $before->ulid);

    $pairId = $createRes->json('data.id');

    $this->actingAs($user, 'web')
        ->patchJson("/api/v1/projects/{$project->ulid}/before-after/{$pairId}", [
            'label_after' => 'Final Grade',
        ])
        ->assertOk()
        ->assertJsonPath('data.label_after', 'Final Grade');

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/projects/{$project->ulid}")
        ->assertOk()
        ->assertJsonCount(1, 'data.before_after_pairs');

    $this->actingAs($user, 'web')
        ->deleteJson("/api/v1/projects/{$project->ulid}/before-after/{$pairId}")
        ->assertNoContent();

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/projects/{$project->ulid}")
        ->assertOk()
        ->assertJsonCount(0, 'data.before_after_pairs');
});

it('forbids managing before-after pairs on another portfolio project', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::firstOrFail();
    $otherPortfolio = Portfolio::factory()->create();
    $otherProject = Project::factory()->create(['portfolio_id' => $otherPortfolio->id]);

    $media = MediaAsset::create([
        'portfolio_id' => $owner->portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/a.jpg',
        'original_name' => 'a.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 1000,
        'status' => MediaStatus::Ready,
    ]);

    $this->actingAs($owner, 'web')
        ->postJson("/api/v1/projects/{$otherProject->ulid}/before-after", [
            'before_media_ulid' => $media->ulid,
            'after_media_ulid' => $media->ulid,
        ])
        ->assertForbidden();
});
