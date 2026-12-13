<?php

namespace App\Actions;

use App\Enums\AvailabilityStatus;
use App\Enums\UserRole;
use App\Models\Niche;
use App\Models\Portfolio;
use App\Models\Section;
use App\Models\Theme;
use App\Models\User;
use Database\Seeders\NicheSeeder;
use Database\Seeders\ThemeSeeder;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use RuntimeException;

/**
 * Provisions or updates the single-tenant owner user, portfolio, and default sections.
 */
class ProvisionPortfolioAction
{
    /**
     * @param  array{
     *     name: string,
     *     email: string,
     *     password: string,
     *     niche: string,
     *     theme: string,
     *     display_name?: string|null,
     *     headline?: string|null,
     *     force?: bool
     * }  $data
     */
    public function execute(array $data): Portfolio
    {
        if (! Niche::query()->exists()) {
            (new NicheSeeder)->run();
        }
        if (! Theme::query()->exists()) {
            (new ThemeSeeder)->run();
        }

        $niche = Niche::where('key', $data['niche'])->first();
        if (! $niche) {
            throw new InvalidArgumentException("Unknown niche [{$data['niche']}].");
        }

        $theme = Theme::where('key', $data['theme'])->first();
        if (! $theme) {
            throw new InvalidArgumentException("Unknown theme [{$data['theme']}].");
        }

        $force = (bool) ($data['force'] ?? false);
        $existingUser = User::query()->first();

        if ($existingUser && ! $force) {
            throw new RuntimeException('CraftFolio is already provisioned. Use --force to update.');
        }

        return DB::transaction(function () use ($data, $niche, $theme, $existingUser): Portfolio {
            $user = $existingUser ?? new User;
            $user->fill([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'role' => UserRole::Owner,
            ]);
            $user->email_verified_at ??= now();
            $user->save();

            $displayName = $data['display_name'] ?? $data['name'];
            $headline = $data['headline'] ?? $this->defaultHeadlineForNiche($niche->key);

            $portfolio = $user->portfolio ?? new Portfolio(['user_id' => $user->id]);
            $portfolio->fill([
                'niche_id' => $niche->id,
                'theme_id' => $theme->id,
                'display_name' => $displayName,
                'headline' => $headline,
                'availability' => $portfolio->availability ?? AvailabilityStatus::Available,
                'settings' => $portfolio->settings ?? [
                    'accent' => $theme->config['accent'] ?? '#E5B454',
                    'motion_level' => $theme->config['motion_level'] ?? 'full',
                    'custom_cursor' => true,
                    'sound_profile' => 'drop',
                ],
                'seo' => $portfolio->seo ?? [
                    'title' => "{$displayName} — Portfolio",
                    'description' => 'Selected works, case studies, and contact.',
                ],
            ]);
            $portfolio->save();

            if (! $portfolio->sections()->exists()) {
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

            return $portfolio->load(['user', 'niche', 'theme', 'sections']);
        });
    }

    private function defaultHeadlineForNiche(string $nicheKey): string
    {
        $presetHeadline = config("craftfolio_presets.{$nicheKey}.headline");
        if (is_string($presetHeadline) && $presetHeadline !== '') {
            return $presetHeadline;
        }

        return 'Creative Portfolio';
    }
}
