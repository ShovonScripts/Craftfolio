<?php

use App\Enums\ProjectType;
use App\Models\Category;
use App\Models\Client;
use App\Models\Portfolio;
use App\Models\Project;
use App\Models\Section;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Testimonial;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('returns 404 for public portfolio endpoints when portfolio is unpublished', function () {
    $this->seed(DatabaseSeeder::class);

    $this->getJson('/api/v1/public/portfolio')->assertNotFound();
    $this->getJson('/api/v1/public/portfolio/projects')->assertNotFound();
    $this->getJson('/api/v1/public/portfolio/projects/anything')->assertNotFound();

    $this->getJson('/api/v1/public/sitemap')
        ->assertOk()
        ->assertJsonPath('data.is_published', false)
        ->assertJsonCount(0, 'data.projects');
});

it('returns only visible sections, services, testimonials, and published projects when published', function () {
    $this->seed(DatabaseSeeder::class);
    $portfolio = Portfolio::firstOrFail();
    $portfolio->update(['is_published' => true, 'published_at' => now()]);

    // Hide one section
    Section::where('portfolio_id', $portfolio->id)
        ->where('type', 'showreel')
        ->update(['is_visible' => false]);

    Service::create(['portfolio_id' => $portfolio->id, 'title' => 'Visible Service', 'is_visible' => true]);
    Service::create(['portfolio_id' => $portfolio->id, 'title' => 'Hidden Service', 'is_visible' => false]);

    Testimonial::create(['portfolio_id' => $portfolio->id, 'author_name' => 'Visible Author', 'quote' => 'Great!', 'is_visible' => true]);
    Testimonial::create(['portfolio_id' => $portfolio->id, 'author_name' => 'Hidden Author', 'quote' => 'Draft', 'is_visible' => false]);

    Client::create(['portfolio_id' => $portfolio->id, 'name' => 'Aura']);
    Skill::create(['portfolio_id' => $portfolio->id, 'name' => 'Resolve']);
    SocialLink::create(['portfolio_id' => $portfolio->id, 'platform' => 'vimeo', 'url' => 'https://vimeo.com/test']);

    $this->getJson('/api/v1/public/portfolio')
        ->assertOk()
        ->assertJsonPath('data.display_name', $portfolio->display_name)
        ->assertJsonCount(8, 'data.sections')
        ->assertJsonCount(1, 'data.services')
        ->assertJsonPath('data.services.0.title', 'Visible Service')
        ->assertJsonCount(1, 'data.testimonials')
        ->assertJsonPath('data.testimonials.0.author_name', 'Visible Author')
        ->assertJsonCount(1, 'data.clients')
        ->assertJsonCount(1, 'data.skills')
        ->assertJsonCount(1, 'data.social_links');
});

it('filters published projects and hides draft projects on public endpoints', function () {
    $this->seed(DatabaseSeeder::class);
    $portfolio = Portfolio::firstOrFail();
    $portfolio->update(['is_published' => true, 'published_at' => now()]);

    $cat = Category::create([
        'portfolio_id' => $portfolio->id,
        'name' => 'Commercial',
        'slug' => 'commercial',
    ]);

    Project::create([
        'portfolio_id' => $portfolio->id,
        'category_id' => $cat->id,
        'type' => ProjectType::Video,
        'title' => 'Published Featured',
        'slug' => 'published-featured',
        'is_featured' => true,
        'is_published' => true,
        'position' => 0,
    ]);

    Project::create([
        'portfolio_id' => $portfolio->id,
        'type' => ProjectType::CaseStudy,
        'title' => 'Published Regular',
        'slug' => 'published-regular',
        'is_featured' => false,
        'is_published' => true,
        'position' => 1,
    ]);

    Project::create([
        'portfolio_id' => $portfolio->id,
        'type' => ProjectType::Video,
        'title' => 'Draft Secret',
        'slug' => 'draft-secret',
        'is_published' => false,
        'position' => 2,
    ]);

    $this->getJson('/api/v1/public/portfolio/projects')
        ->assertOk()
        ->assertJsonCount(2, 'data');

    $this->getJson('/api/v1/public/portfolio/projects?featured=1')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.slug', 'published-featured');

    $this->getJson('/api/v1/public/portfolio/projects?category=commercial')
        ->assertOk()
        ->assertJsonCount(1, 'data');

    $this->getJson('/api/v1/public/portfolio/projects/published-featured')
        ->assertOk()
        ->assertJsonPath('data.title', 'Published Featured');

    $this->getJson('/api/v1/public/portfolio/projects/draft-secret')
        ->assertNotFound();

    $this->getJson('/api/v1/public/sitemap')
        ->assertOk()
        ->assertJsonPath('data.is_published', true)
        ->assertJsonCount(2, 'data.projects');
});
