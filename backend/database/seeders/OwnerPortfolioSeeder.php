<?php

namespace Database\Seeders;

use App\Enums\AvailabilityStatus;
use App\Enums\UserRole;
use App\Models\Niche;
use App\Models\Portfolio;
use App\Models\Section;
use App\Models\Theme;
use App\Models\User;
use Illuminate\Database\Seeder;

class OwnerPortfolioSeeder extends Seeder
{
    public function run(): void
    {
        if (User::query()->exists()) {
            return;
        }

        $ownerEmail = env('CRAFTFOLIO_OWNER_EMAIL', 'owner@craftfolio.local');
        $ownerName = env('CRAFTFOLIO_OWNER_NAME', 'Alex Mercer');
        $ownerPassword = env('CRAFTFOLIO_OWNER_PASSWORD', 'password');
        $nicheKey = env('CRAFTFOLIO_NICHE', 'video_editor');
        $themeKey = env('CRAFTFOLIO_THEME', 'noir');

        $niche = Niche::where('key', $nicheKey)->first() ?? Niche::firstOrFail();
        $theme = Theme::where('key', $themeKey)->first() ?? Theme::firstOrFail();

        $user = User::create([
            'name' => $ownerName,
            'email' => $ownerEmail,
            'password' => $ownerPassword,
            'role' => UserRole::Owner,
            'email_verified_at' => now(),
        ]);

        $portfolio = Portfolio::create([
            'user_id' => $user->id,
            'niche_id' => $niche->id,
            'theme_id' => $theme->id,
            'display_name' => $ownerName,
            'headline' => $niche->key === 'video_editor'
                ? 'Cinematic Video Editor & Colorist'
                : 'Brand & Visual Designer',
            'bio' => 'Crafting visual stories with precision, rhythm, and intentional design.',
            'availability' => AvailabilityStatus::Available,
            'settings' => [
                'accent' => $theme->config['accent'] ?? '#E5B454',
                'motion_level' => $theme->config['motion_level'] ?? 'full',
                'custom_cursor' => true,
            ],
            'seo' => [
                'title' => "{$ownerName} — Portfolio",
                'description' => 'Selected works, case studies, and contact.',
            ],
            'is_published' => false,
        ]);

        foreach ($niche->default_sections as $index => $sectionType) {
            Section::create([
                'portfolio_id' => $portfolio->id,
                'type' => $sectionType,
                'position' => $index,
                'is_visible' => true,
                'content' => [],
            ]);
        }
    }
}
