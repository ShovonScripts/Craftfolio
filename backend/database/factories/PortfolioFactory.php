<?php

namespace Database\Factories;

use App\Enums\AvailabilityStatus;
use App\Models\Niche;
use App\Models\Portfolio;
use App\Models\Theme;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Portfolio>
 */
class PortfolioFactory extends Factory
{
    public function definition(): array
    {
        return [
            'ulid' => (string) Str::ulid(),
            'user_id' => User::factory(),
            'niche_id' => fn () => Niche::first()?->id ?? Niche::create([
                'key' => 'video_editor',
                'label' => 'Video Editor',
                'default_sections' => ['hero', 'work', 'contact'],
                'project_types' => ['video', 'case_study'],
            ])->id,
            'theme_id' => fn () => Theme::first()?->id ?? Theme::create([
                'key' => 'noir',
                'name' => 'Noir',
                'config' => ['bg' => '#0A0A0B', 'fg' => '#F5F5F4', 'accent' => '#E5B454'],
                'is_active' => true,
            ])->id,
            'display_name' => fake()->name(),
            'headline' => fake()->sentence(4),
            'bio' => fake()->paragraph(),
            'availability' => AvailabilityStatus::Available,
            'is_published' => false,
        ];
    }
}
