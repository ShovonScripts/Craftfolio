<?php

namespace Database\Seeders;

use App\Models\Theme;
use Illuminate\Database\Seeder;

class ThemeSeeder extends Seeder
{
    public function run(): void
    {
        $themes = [
            [
                'key' => 'noir',
                'name' => 'Noir',
                'is_active' => true,
                'config' => [
                    'bg' => '#0A0A0B',
                    'bg_elevated' => '#141416',
                    'fg' => '#F5F5F4',
                    'fg_muted' => '#A1A1AA',
                    'border' => '#27272A',
                    'accent' => '#E5B454',
                    'accent_fg' => '#0A0A0B',
                    'font_display' => 'Clash Display',
                    'font_body' => 'Inter',
                    'motion_level' => 'full',
                ],
            ],
            [
                'key' => 'studio',
                'name' => 'Studio',
                'is_active' => true,
                'config' => [
                    'bg' => '#F4F1EA',
                    'bg_elevated' => '#FFFFFF',
                    'fg' => '#111111',
                    'fg_muted' => '#52525B',
                    'border' => '#E4E0D8',
                    'accent' => '#FF4D2E',
                    'accent_fg' => '#FFFFFF',
                    'font_display' => 'Instrument Serif',
                    'font_body' => 'Inter',
                    'motion_level' => 'full',
                ],
            ],
            [
                'key' => 'neon',
                'name' => 'Neon',
                'is_active' => true,
                'config' => [
                    'bg' => '#07070D',
                    'bg_elevated' => '#11111B',
                    'fg' => '#F8FAFC',
                    'fg_muted' => '#94A3B8',
                    'border' => '#1E293B',
                    'accent' => '#7C5CFF',
                    'accent_fg' => '#FFFFFF',
                    'accent_secondary' => '#00E0FF',
                    'font_display' => 'Syne',
                    'font_body' => 'Manrope',
                    'motion_level' => 'full',
                ],
            ],
        ];

        foreach ($themes as $theme) {
            Theme::updateOrCreate(
                ['key' => $theme['key']],
                $theme
            );
        }
    }
}
