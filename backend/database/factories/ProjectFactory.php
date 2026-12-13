<?php

namespace Database\Factories;

use App\Enums\ProjectType;
use App\Models\Portfolio;
use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->sentence(3);

        return [
            'ulid' => (string) Str::ulid(),
            'portfolio_id' => Portfolio::factory(),
            'type' => ProjectType::Video,
            'title' => $title,
            'slug' => Str::slug($title).'-'.Str::lower(Str::random(5)),
            'summary' => fake()->sentence(10),
            'is_featured' => false,
            'is_published' => true,
            'position' => 0,
            'views_count' => 0,
        ];
    }
}
