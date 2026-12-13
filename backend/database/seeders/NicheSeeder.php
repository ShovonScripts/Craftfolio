<?php

namespace Database\Seeders;

use App\Enums\ProjectType;
use App\Enums\SectionType;
use App\Models\Niche;
use Illuminate\Database\Seeder;

class NicheSeeder extends Seeder
{
    public function run(): void
    {
        $niches = [
            [
                'key' => 'video_editor',
                'label' => 'Video Editor',
                'icon' => 'film',
                'default_sections' => [
                    SectionType::Hero->value,
                    SectionType::Showreel->value,
                    SectionType::Featured->value,
                    SectionType::Work->value,
                    SectionType::About->value,
                    SectionType::Services->value,
                    SectionType::Testimonials->value,
                    SectionType::Clients->value,
                    SectionType::Contact->value,
                ],
                'project_types' => [
                    ProjectType::Video->value,
                    ProjectType::CaseStudy->value,
                ],
            ],
            [
                'key' => 'graphic_designer',
                'label' => 'Graphic Designer',
                'icon' => 'palette',
                'default_sections' => [
                    SectionType::Hero->value,
                    SectionType::Featured->value,
                    SectionType::Work->value,
                    SectionType::About->value,
                    SectionType::Services->value,
                    SectionType::Testimonials->value,
                    SectionType::Clients->value,
                    SectionType::Contact->value,
                ],
                'project_types' => [
                    ProjectType::Gallery->value,
                    ProjectType::CaseStudy->value,
                ],
            ],
        ];

        foreach ($niches as $niche) {
            Niche::updateOrCreate(
                ['key' => $niche['key']],
                $niche
            );
        }
    }
}
