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

it('creates, lists, filters, updates, reorders, and deletes projects with categories and tags', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();
    $portfolio = $user->portfolio;

    $catRes = $this->actingAs($user, 'web')
        ->postJson('/api/v1/categories', ['name' => 'Commercial'])
        ->assertCreated();
    $categoryId = $catRes->json('data.id');

    $tagRes = $this->actingAs($user, 'web')
        ->postJson('/api/v1/tags', ['name' => 'Color Grading'])
        ->assertCreated();
    $tagId = $tagRes->json('data.id');

    $p1 = $this->actingAs($user, 'web')
        ->postJson('/api/v1/projects', [
            'type' => 'video',
            'title' => 'Aura Brand Film',
            'category_id' => $categoryId,
            'tag_ids' => [$tagId],
            'is_featured' => true,
            'is_published' => true,
        ])
        ->assertCreated()
        ->assertJsonPath('data.slug', 'aura-brand-film')
        ->assertJsonPath('data.category.slug', 'commercial')
        ->assertJsonCount(1, 'data.tags');

    $p2 = $this->actingAs($user, 'web')
        ->postJson('/api/v1/projects', [
            'type' => 'case_study',
            'title' => 'Solstice Title Sequence',
            'is_published' => false,
        ])
        ->assertCreated();

    $ulid1 = $p1->json('data.ulid');
    $ulid2 = $p2->json('data.ulid');

    // Filter published
    $this->actingAs($user, 'web')
        ->getJson('/api/v1/projects?published=1')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    // Reorder
    $this->actingAs($user, 'web')
        ->putJson('/api/v1/projects/reorder', [
            'order' => [$ulid2, $ulid1],
        ])
        ->assertOk();

    expect(Project::where('ulid', $ulid2)->value('position'))->toBe(0)
        ->and(Project::where('ulid', $ulid1)->value('position'))->toBe(1);

    // Update
    $this->actingAs($user, 'web')
        ->patchJson("/api/v1/projects/{$ulid1}", ['title' => 'Aura Brand Film v2'])
        ->assertOk()
        ->assertJsonPath('data.title', 'Aura Brand Film v2');

    // Soft delete
    $this->actingAs($user, 'web')
        ->deleteJson("/api/v1/projects/{$ulid2}")
        ->assertNoContent();

    expect(Project::where('ulid', $ulid2)->exists())->toBeFalse();
});

it('attaches, reorders, and detaches media on a project', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();
    $portfolio = $user->portfolio;

    $media1 = MediaAsset::create([
        'portfolio_id' => $portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/a.jpg',
        'original_name' => 'a.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 1000,
        'status' => MediaStatus::Ready,
    ]);

    $media2 = MediaAsset::create([
        'portfolio_id' => $portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/b.jpg',
        'original_name' => 'b.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 1000,
        'status' => MediaStatus::Ready,
    ]);

    $projectRes = $this->actingAs($user, 'web')
        ->postJson('/api/v1/projects', [
            'type' => 'gallery',
            'title' => 'Editorial Posters',
        ])
        ->assertCreated();

    $projectUlid = $projectRes->json('data.ulid');

    $this->actingAs($user, 'web')
        ->postJson("/api/v1/projects/{$projectUlid}/media", [
            'media_id' => $media1->ulid,
            'caption' => 'Poster 1',
        ])
        ->assertCreated();

    $this->actingAs($user, 'web')
        ->postJson("/api/v1/projects/{$projectUlid}/media", [
            'media_id' => $media2->ulid,
            'caption' => 'Poster 2',
        ])
        ->assertCreated();

    $this->actingAs($user, 'web')
        ->putJson("/api/v1/projects/{$projectUlid}/media/reorder", [
            'order' => [$media2->ulid, $media1->ulid],
        ])
        ->assertOk();

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/projects/{$projectUlid}")
        ->assertOk()
        ->assertJsonPath('data.media_items.0.media.ulid', $media2->ulid)
        ->assertJsonPath('data.media_items.1.media.ulid', $media1->ulid);

    $this->actingAs($user, 'web')
        ->deleteJson("/api/v1/projects/{$projectUlid}/media/{$media1->ulid}")
        ->assertNoContent();

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/projects/{$projectUlid}")
        ->assertOk()
        ->assertJsonCount(1, 'data.media_items');
});

it('forbids accessing another portfolio project', function () {
    $this->seed(DatabaseSeeder::class);
    $owner = User::firstOrFail();
    $otherPortfolio = Portfolio::factory()->create();
    $otherProject = Project::factory()->create(['portfolio_id' => $otherPortfolio->id]);

    $this->actingAs($owner, 'web')
        ->getJson("/api/v1/projects/{$otherProject->ulid}")
        ->assertForbidden();
});
