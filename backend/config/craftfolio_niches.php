<?php

use App\Enums\ProjectType;
use App\Enums\SectionType;

return [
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
    [
        'key' => 'photographer',
        'label' => 'Photographer',
        'icon' => 'camera',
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
    [
        'key' => 'motion_designer',
        'label' => 'Motion Designer',
        'icon' => 'sparkles',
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
        'key' => 'ui_ux_designer',
        'label' => 'UI/UX Designer',
        'icon' => 'layout',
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
            ProjectType::CaseStudy->value,
            ProjectType::Gallery->value,
        ],
    ],
    [
        'key' => '3d_artist',
        'label' => '3D Artist',
        'icon' => 'box',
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
            ProjectType::Gallery->value,
            ProjectType::Video->value,
            ProjectType::CaseStudy->value,
        ],
    ],
];
