<?php

namespace Database\Seeders;

use App\Models\Niche;
use Illuminate\Database\Seeder;

class NicheSeeder extends Seeder
{
    public function run(): void
    {
        /** @var array<int, array<string, mixed>> $niches */
        $niches = config('craftfolio_niches', []);

        foreach ($niches as $niche) {
            Niche::updateOrCreate(
                ['key' => $niche['key']],
                $niche
            );
        }
    }
}
