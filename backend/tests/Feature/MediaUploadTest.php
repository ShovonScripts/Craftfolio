<?php

use App\Enums\MediaStatus;
use App\Jobs\ProcessImageVariants;
use App\Models\MediaAsset;
use App\Models\Portfolio;
use App\Models\User;
use App\Services\MediaService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('returns local upload instructions from sign endpoint', function () {
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media/uploads/sign')
        ->assertOk()
        ->assertJsonPath('data.mode', 'local')
        ->assertJsonPath('data.method', 'POST');
});

it('uploads an image, dispatches variant processing job, and generates variants + blurhash', function () {
    Storage::fake('public');
    Queue::fake();
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $file = UploadedFile::fake()->image('showreel-frame.png', 1600, 900);

    $response = $this->actingAs($user, 'web')
        ->post('/api/v1/media', [
            'file' => $file,
            'alt_text' => 'Showreel opening frame',
        ]);

    $response->assertCreated()
        ->assertJsonPath('data.kind', 'image')
        ->assertJsonPath('data.status', 'pending')
        ->assertJsonPath('data.alt_text', 'Showreel opening frame');

    Queue::assertPushed(ProcessImageVariants::class);

    $asset = MediaAsset::firstOrFail();
    Storage::disk('public')->assertExists($asset->path);

    // Run the job synchronously to verify GD variants + BlurHash generation
    (new ProcessImageVariants($asset->id))->handle(app(MediaService::class));

    $asset->refresh();
    expect($asset->status)->toBe(MediaStatus::Ready)
        ->and($asset->width)->toBe(1600)
        ->and($asset->height)->toBe(900)
        ->and($asset->blurhash)->not->toBeEmpty()
        ->and($asset->variants)->toHaveKeys(['thumb', 'md', 'lg']);

    foreach ($asset->variants as $variantPath) {
        Storage::disk('public')->assertExists($variantPath);
    }

    $this->actingAs($user, 'web')
        ->getJson("/api/v1/media/{$asset->ulid}")
        ->assertOk()
        ->assertJsonPath('data.status', 'ready');

    $this->actingAs($user, 'web')
        ->deleteJson("/api/v1/media/{$asset->ulid}")
        ->assertNoContent();

    expect(MediaAsset::find($asset->id))->toBeNull();
    Storage::disk('public')->assertMissing($asset->path);
});

it('forbids viewing or deleting another portfolio media asset', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);
    $otherPortfolio = Portfolio::factory()->create();

    $asset = MediaAsset::create([
        'portfolio_id' => $otherPortfolio->id,
        'kind' => 'image',
        'disk' => 'public',
        'path' => 'uploads/other.jpg',
        'original_name' => 'other.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 1234,
        'status' => MediaStatus::Ready,
    ]);

    $owner = User::firstOrFail();

    $this->actingAs($owner, 'web')
        ->getJson("/api/v1/media/{$asset->ulid}")
        ->assertForbidden();

    $this->actingAs($owner, 'web')
        ->deleteJson("/api/v1/media/{$asset->ulid}")
        ->assertForbidden();
});

it('rejects disallowed file extensions on upload', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $badFile = UploadedFile::fake()->create('script.php', 10, 'application/x-php');

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media', ['file' => $badFile])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['file']);
});

it('rejects unsafe storage paths on media registration', function () {
    Storage::fake('public');
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media', ['path' => '../secret.txt'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['path']);

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/media', ['path' => '/etc/passwd'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['path']);
});

it('processes jpeg, png with transparency, webp, and gif uploads into variants and valid urls', function (string $filename, string $mime) {
    Storage::fake('public');
    Queue::fake();
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $file = UploadedFile::fake()->image($filename, 1200, 800);

    $response = $this->actingAs($user, 'web')
        ->post('/api/v1/media', ['file' => $file]);

    $response->assertCreated()
        ->assertJsonPath('data.kind', 'image')
        ->assertJsonPath('data.mime', $mime);

    $asset = MediaAsset::latest('id')->firstOrFail();
    (new ProcessImageVariants($asset->id))->handle(app(MediaService::class));

    $asset->refresh();
    expect($asset->status)->toBe(MediaStatus::Ready)
        ->and($asset->width)->toBe(1200)
        ->and($asset->height)->toBe(800)
        ->and($asset->blurhash)->not->toBeEmpty()
        ->and($asset->variants)->toHaveKeys(['thumb', 'md', 'lg']);

    $showResponse = $this->actingAs($user, 'web')
        ->getJson("/api/v1/media/{$asset->ulid}")
        ->assertOk()
        ->assertJsonPath('data.status', 'ready');

    $urls = $showResponse->json('data.urls');
    expect($urls)->toHaveKeys(['original', 'thumb', 'md', 'lg']);
})->with([
    'jpeg' => ['photo.jpg', 'image/jpeg'],
    'png' => ['graphic.png', 'image/png'],
    'webp' => ['render.webp', 'image/webp'],
    'gif' => ['loop.gif', 'image/gif'],
]);
