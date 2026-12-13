<?php

namespace App\Actions;

use App\Jobs\RevalidateFrontend;
use App\Models\Category;
use App\Models\Client;
use App\Models\Portfolio;
use App\Models\Project;
use App\Models\Service;
use App\Models\Skill;
use App\Models\SocialLink;
use App\Models\Tag;
use App\Models\Testimonial;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/**
 * Populates a portfolio with starter categories, tags, projects, services,
 * testimonials, clients, skills, and social links from a niche preset pack.
 */
class ApplyStarterPackAction
{
    /**
     * @return array<int, array{
     *     key: string,
     *     name: string,
     *     description: string,
     *     niche: string,
     *     counts: array<string, int>
     * }>
     */
    public function availablePresets(): array
    {
        /** @var array<string, array<string, mixed>> $presets */
        $presets = Config::get('craftfolio_presets', []);
        $list = [];

        foreach ($presets as $key => $preset) {
            $list[] = [
                'key' => (string) ($preset['key'] ?? $key),
                'name' => (string) ($preset['name'] ?? $key),
                'description' => (string) ($preset['description'] ?? ''),
                'niche' => (string) ($preset['niche'] ?? $key),
                'counts' => [
                    'projects' => count($preset['projects'] ?? []),
                    'services' => count($preset['services'] ?? []),
                    'testimonials' => count($preset['testimonials'] ?? []),
                    'skills' => count($preset['skills'] ?? []),
                    'clients' => count($preset['clients'] ?? []),
                ],
            ];
        }

        return $list;
    }

    /**
     * @return array{
     *     applied_preset: string,
     *     counts: array<string, int>,
     *     portfolio: Portfolio
     * }
     */
    public function execute(Portfolio $portfolio, ?string $presetKey = null, bool $replaceExisting = false): array
    {
        $portfolio->loadMissing(['niche', 'sections']);
        $targetKey = $presetKey ?: $portfolio->niche?->key ?: 'video_editor';

        /** @var array<string, mixed>|null $preset */
        $preset = Config::get("craftfolio_presets.{$targetKey}");
        if (! is_array($preset)) {
            throw new InvalidArgumentException("Unknown starter pack preset [{$targetKey}].");
        }

        $counts = DB::transaction(function () use ($portfolio, $preset, $replaceExisting): array {
            if ($replaceExisting) {
                $portfolio->projects()->withTrashed()->each(fn (Project $p) => $p->forceDelete());
                $portfolio->categories()->delete();
                $portfolio->tags()->delete();
                $portfolio->services()->delete();
                $portfolio->testimonials()->delete();
                $portfolio->clients()->delete();
                $portfolio->skills()->delete();
                $portfolio->socialLinks()->delete();
            }

            $portfolioUpdates = [];
            if (($replaceExisting || ! $portfolio->headline) && ! empty($preset['headline'])) {
                $portfolioUpdates['headline'] = $preset['headline'];
            }
            if (($replaceExisting || ! $portfolio->bio) && ! empty($preset['bio'])) {
                $portfolioUpdates['bio'] = $preset['bio'];
            }
            if ($portfolioUpdates !== []) {
                $portfolio->update($portfolioUpdates);
            }

            $sectionHeadings = $preset['section_headings'] ?? [];
            if (is_array($sectionHeadings)) {
                foreach ($portfolio->sections as $section) {
                    $presetContent = $sectionHeadings[$section->type->value] ?? null;
                    if (! is_array($presetContent)) {
                        continue;
                    }
                    $currentContent = is_array($section->content) ? $section->content : [];
                    if ($replaceExisting || $currentContent === []) {
                        $section->update(['content' => $presetContent]);
                    }
                }
            }

            $counts = [
                'categories' => 0,
                'tags' => 0,
                'projects' => 0,
                'services' => 0,
                'testimonials' => 0,
                'clients' => 0,
                'skills' => 0,
                'social_links' => 0,
            ];

            /** @var array<string, Category> $categoryMap */
            $categoryMap = [];
            foreach ($portfolio->categories()->get() as $existingCat) {
                $categoryMap[$existingCat->slug] = $existingCat;
            }
            foreach (($preset['categories'] ?? []) as $index => $catData) {
                $slug = (string) $catData['slug'];
                if (! isset($categoryMap[$slug])) {
                    $categoryMap[$slug] = Category::create([
                        'portfolio_id' => $portfolio->id,
                        'name' => (string) $catData['name'],
                        'slug' => $slug,
                        'position' => $index,
                    ]);
                    $counts['categories']++;
                }
            }

            /** @var array<string, Tag> $tagMap */
            $tagMap = [];
            foreach ($portfolio->tags()->get() as $existingTag) {
                $tagMap[$existingTag->slug] = $existingTag;
            }
            foreach (($preset['tags'] ?? []) as $tagData) {
                $slug = (string) $tagData['slug'];
                if (! isset($tagMap[$slug])) {
                    $tagMap[$slug] = Tag::create([
                        'portfolio_id' => $portfolio->id,
                        'name' => (string) $tagData['name'],
                        'slug' => $slug,
                    ]);
                    $counts['tags']++;
                }
            }

            if ($replaceExisting || ! $portfolio->projects()->exists()) {
                foreach (($preset['projects'] ?? []) as $index => $projectData) {
                    $slug = (string) $projectData['slug'];
                    if ($portfolio->projects()->where('slug', $slug)->exists()) {
                        continue;
                    }
                    $catSlug = (string) ($projectData['category_slug'] ?? '');
                    $project = Project::create([
                        'portfolio_id' => $portfolio->id,
                        'category_id' => $catSlug !== '' && isset($categoryMap[$catSlug]) ? $categoryMap[$catSlug]->id : null,
                        'type' => $projectData['type'],
                        'title' => $projectData['title'],
                        'slug' => $slug,
                        'summary' => $projectData['summary'] ?? null,
                        'description' => $projectData['description'] ?? null,
                        'client_name' => $projectData['client_name'] ?? null,
                        'role' => $projectData['role'] ?? null,
                        'year' => $projectData['year'] ?? null,
                        'tools' => $projectData['tools'] ?? [],
                        'is_featured' => (bool) ($projectData['is_featured'] ?? false),
                        'is_published' => (bool) ($projectData['is_published'] ?? true),
                        'position' => $index,
                    ]);

                    $tagIds = [];
                    foreach (($projectData['tag_slugs'] ?? []) as $tagSlug) {
                        if (isset($tagMap[$tagSlug])) {
                            $tagIds[] = $tagMap[$tagSlug]->id;
                        }
                    }
                    if ($tagIds !== []) {
                        $project->tags()->sync($tagIds);
                    }
                    $counts['projects']++;
                }
            }

            if ($replaceExisting || ! $portfolio->services()->exists()) {
                foreach (($preset['services'] ?? []) as $index => $item) {
                    Service::create([
                        'portfolio_id' => $portfolio->id,
                        'title' => $item['title'],
                        'description' => $item['description'] ?? null,
                        'price_from' => $item['price_from'] ?? null,
                        'currency' => $item['currency'] ?? 'USD',
                        'unit' => $item['unit'] ?? null,
                        'position' => $index,
                        'is_visible' => true,
                    ]);
                    $counts['services']++;
                }
            }

            if ($replaceExisting || ! $portfolio->testimonials()->exists()) {
                foreach (($preset['testimonials'] ?? []) as $index => $item) {
                    Testimonial::create([
                        'portfolio_id' => $portfolio->id,
                        'author_name' => $item['author_name'],
                        'author_role' => $item['author_role'] ?? null,
                        'author_company' => $item['author_company'] ?? null,
                        'quote' => $item['quote'],
                        'rating' => $item['rating'] ?? 5,
                        'position' => $index,
                        'is_visible' => true,
                    ]);
                    $counts['testimonials']++;
                }
            }

            if ($replaceExisting || ! $portfolio->clients()->exists()) {
                foreach (($preset['clients'] ?? []) as $index => $item) {
                    Client::create([
                        'portfolio_id' => $portfolio->id,
                        'name' => $item['name'],
                        'url' => $item['url'] ?? null,
                        'position' => $index,
                    ]);
                    $counts['clients']++;
                }
            }

            if ($replaceExisting || ! $portfolio->skills()->exists()) {
                foreach (($preset['skills'] ?? []) as $index => $item) {
                    Skill::create([
                        'portfolio_id' => $portfolio->id,
                        'name' => $item['name'],
                        'level' => $item['level'] ?? null,
                        'group' => $item['group'] ?? null,
                        'position' => $index,
                    ]);
                    $counts['skills']++;
                }
            }

            if ($replaceExisting || ! $portfolio->socialLinks()->exists()) {
                foreach (($preset['social_links'] ?? []) as $index => $item) {
                    SocialLink::create([
                        'portfolio_id' => $portfolio->id,
                        'platform' => $item['platform'],
                        'url' => $item['url'],
                        'position' => $index,
                    ]);
                    $counts['social_links']++;
                }
            }

            return $counts;
        });

        RevalidateFrontend::dispatch(['portfolio']);

        return [
            'applied_preset' => $targetKey,
            'counts' => $counts,
            'portfolio' => $portfolio->fresh(['niche', 'theme', 'sections']),
        ];
    }
}
