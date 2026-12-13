<?php

use App\Jobs\RevalidateFrontend;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;

uses(RefreshDatabase::class);

it('publishes and unpublishes portfolio and dispatches frontend revalidation job', function () {
    Queue::fake();
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio/publish')
        ->assertOk()
        ->assertJsonPath('data.is_published', true);

    Queue::assertPushed(RevalidateFrontend::class);

    $this->actingAs($user, 'web')
        ->postJson('/api/v1/portfolio/unpublish')
        ->assertOk()
        ->assertJsonPath('data.is_published', false);

    Queue::assertPushed(RevalidateFrontend::class, 2);
});

it('calls frontend revalidate webhook with secret header', function () {
    Http::fake([
        'http://localhost:3000/api/revalidate' => Http::response(['revalidated' => true], 200),
    ]);

    config()->set('services.frontend.url', 'http://localhost:3000');
    config()->set('services.frontend.revalidate_secret', 'test-secret');

    (new RevalidateFrontend(['portfolio']))->handle();

    Http::assertSent(function ($request) {
        return $request->url() === 'http://localhost:3000/api/revalidate'
            && $request->hasHeader('x-revalidate-secret', 'test-secret')
            && $request['tags'] === ['portfolio'];
    });
});
