<?php

use App\Enums\AnalyticsEventType;
use App\Enums\MediaKind;
use App\Enums\MediaStatus;
use App\Enums\ProjectType;
use App\Models\AnalyticsEvent;
use App\Models\BeforeAfterPair;
use App\Models\Category;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\MediaAsset;
use App\Models\Niche;
use App\Models\Portfolio;
use App\Models\Project;
use App\Models\ProjectMedia;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Tag;
use App\Models\Testimonial;
use App\Models\Theme;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('seeds niches, themes, and starter owner portfolio', function () {
    $this->seed(DatabaseSeeder::class);

    expect(Niche::count())->toBe(6)
        ->and(Theme::count())->toBe(3)
        ->and(User::count())->toBe(1)
        ->and(Portfolio::count())->toBe(1);

    $portfolio = Portfolio::with(['user', 'niche', 'theme', 'sections'])->firstOrFail();

    expect($portfolio->ulid)->toHaveLength(26)
        ->and($portfolio->user->ulid)->toHaveLength(26)
        ->and($portfolio->niche->key)->toBe('video_editor')
        ->and($portfolio->theme->key)->toBe('noir')
        ->and($portfolio->sections)->toHaveCount(9);
});

it('supports full portfolio content relationships', function () {
    $this->seed(DatabaseSeeder::class);
    $portfolio = Portfolio::firstOrFail();

    $category = Category::create([
        'portfolio_id' => $portfolio->id,
        'name' => 'Commercial',
        'slug' => 'commercial',
        'position' => 0,
    ]);

    $cover = MediaAsset::create([
        'portfolio_id' => $portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/cover.jpg',
        'original_name' => 'cover.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 102400,
        'status' => MediaStatus::Ready,
    ]);

    $after = MediaAsset::create([
        'portfolio_id' => $portfolio->id,
        'kind' => MediaKind::Image,
        'disk' => 'public',
        'path' => 'uploads/after.jpg',
        'original_name' => 'after.jpg',
        'mime' => 'image/jpeg',
        'size_bytes' => 102400,
        'status' => MediaStatus::Ready,
    ]);

    $project = Project::create([
        'portfolio_id' => $portfolio->id,
        'category_id' => $category->id,
        'type' => ProjectType::Video,
        'title' => 'Brand Film — Aura',
        'slug' => 'brand-film-aura',
        'cover_media_id' => $cover->id,
        'is_featured' => true,
        'is_published' => true,
        'position' => 0,
    ]);

    $tag = Tag::create([
        'portfolio_id' => $portfolio->id,
        'name' => 'Color Grading',
        'slug' => 'color-grading',
    ]);
    $project->tags()->attach($tag->id);

    ProjectMedia::create([
        'project_id' => $project->id,
        'media_asset_id' => $cover->id,
        'position' => 0,
        'caption' => 'Opening frame',
    ]);

    BeforeAfterPair::create([
        'project_id' => $project->id,
        'before_media_id' => $cover->id,
        'after_media_id' => $after->id,
        'position' => 0,
    ]);

    Service::create([
        'portfolio_id' => $portfolio->id,
        'title' => 'Commercial Editing',
        'price_from' => 1500.00,
        'currency' => 'USD',
        'unit' => 'per project',
    ]);

    Testimonial::create([
        'portfolio_id' => $portfolio->id,
        'author_name' => 'Jane Doe',
        'quote' => 'Incredible pacing and color work.',
        'rating' => 5,
    ]);

    Client::create([
        'portfolio_id' => $portfolio->id,
        'name' => 'Aura Studio',
    ]);

    Skill::create([
        'portfolio_id' => $portfolio->id,
        'name' => 'DaVinci Resolve',
        'level' => 95,
        'group' => 'Software',
    ]);

    SocialLink::create([
        'portfolio_id' => $portfolio->id,
        'platform' => 'vimeo',
        'url' => 'https://vimeo.com/example',
    ]);

    ContactMessage::create([
        'portfolio_id' => $portfolio->id,
        'name' => 'Client Name',
        'email' => 'client@example.com',
        'message' => 'Let us collaborate.',
        'ip_hash' => hash('sha256', '127.0.0.1'),
    ]);

    AnalyticsEvent::create([
        'portfolio_id' => $portfolio->id,
        'project_id' => $project->id,
        'type' => AnalyticsEventType::ProjectView,
        'visitor_hash' => hash('sha256', 'visitor-1'),
    ]);

    expect($project->ulid)->toHaveLength(26)
        ->and($project->category->slug)->toBe('commercial')
        ->and($project->tags)->toHaveCount(1)
        ->and($project->mediaItems)->toHaveCount(1)
        ->and($project->beforeAfterPairs)->toHaveCount(1)
        ->and($portfolio->services)->toHaveCount(1)
        ->and($portfolio->testimonials)->toHaveCount(1)
        ->and($portfolio->clients)->toHaveCount(1)
        ->and($portfolio->skills)->toHaveCount(1)
        ->and($portfolio->socialLinks)->toHaveCount(1)
        ->and($portfolio->contactMessages)->toHaveCount(1)
        ->and($portfolio->analyticsEvents)->toHaveCount(1);
});
