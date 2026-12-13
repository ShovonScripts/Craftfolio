<?php

use App\Enums\MediaStatus;
use App\Jobs\ProcessVideo;
use App\Models\MediaAsset;
use App\Models\User;
use App\Services\MediaService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('uploads a video, dispatches ProcessVideo job, and marks ready gracefully without ffmpeg', function () {
    Storage::fake('public');
    Queue::fake();
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $video = UploadedFile::fake()->create('reel.mp4', 512, 'video/mp4');

    $this->actingAs($user, 'web')
        ->post('/api/v1/media', ['file' => $video])
        ->assertCreated()
        ->assertJsonPath('data.kind', 'video')
        ->assertJsonPath('data.status', 'pending');

    Queue::assertPushed(ProcessVideo::class);

    $asset = MediaAsset::firstOrFail();
    (new ProcessVideo($asset->id))->handle(app(MediaService::class));

    expect($asset->fresh()->status)->toBe(MediaStatus::Ready);
});
