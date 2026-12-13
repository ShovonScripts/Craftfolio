<?php

use App\Mail\NewContactMessageMail;
use App\Models\ContactMessage;
use App\Models\Portfolio;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

it('stores contact message, queues owner email, and manages inbox', function () {
    Mail::fake();
    $this->seed(DatabaseSeeder::class);
    $user = User::firstOrFail();
    $portfolio = $user->portfolio;
    $portfolio->update(['is_published' => true, 'published_at' => now()]);

    $this->postJson('/api/v1/public/portfolio/contact', [
        'name' => 'Sarah Connor',
        'email' => 'sarah@example.com',
        'subject' => 'Commercial Edit Inquiry',
        'message' => 'We would love to hire you for our Q4 brand film.',
        'website' => '',
    ])->assertCreated();

    Mail::assertQueued(NewContactMessageMail::class);

    $message = ContactMessage::firstOrFail();
    expect($message->is_read)->toBeFalse()
        ->and($message->ip_hash)->toHaveLength(64);

    $this->actingAs($user, 'web')
        ->getJson('/api/v1/messages')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.is_read', false);

    $this->actingAs($user, 'web')
        ->patchJson("/api/v1/messages/{$message->id}", ['is_read' => true])
        ->assertOk()
        ->assertJsonPath('data.is_read', true);

    $this->actingAs($user, 'web')
        ->deleteJson("/api/v1/messages/{$message->id}")
        ->assertNoContent();

    expect(ContactMessage::count())->toBe(0);
});

it('rejects contact submission when honeypot is filled or portfolio is unpublished', function () {
    $this->seed(DatabaseSeeder::class);

    // Unpublished portfolio -> 404
    $this->postJson('/api/v1/public/portfolio/contact', [
        'name' => 'Sarah Connor',
        'email' => 'sarah@example.com',
        'message' => 'Hello, checking if published.',
    ])->assertNotFound();

    Portfolio::firstOrFail()->update(['is_published' => true]);

    // Filled honeypot -> 422
    $this->postJson('/api/v1/public/portfolio/contact', [
        'name' => 'Spam Bot',
        'email' => 'bot@example.com',
        'message' => 'Buy cheap backlinks now!',
        'website' => 'https://spam.example.com',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['website']);
});

it('rate limits contact submissions to 5 per minute per ip', function () {
    Mail::fake();
    $this->seed(DatabaseSeeder::class);
    Portfolio::firstOrFail()->update(['is_published' => true]);

    $payload = [
        'name' => 'Client',
        'email' => 'client@example.com',
        'message' => 'Testing rate limiting on the contact form.',
    ];

    for ($i = 0; $i < 5; $i++) {
        $this->postJson('/api/v1/public/portfolio/contact', $payload)->assertCreated();
    }

    $this->postJson('/api/v1/public/portfolio/contact', $payload)->assertTooManyRequests();
});
