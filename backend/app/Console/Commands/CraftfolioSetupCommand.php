<?php

namespace App\Console\Commands;

use App\Actions\ApplyStarterPackAction;
use App\Actions\ProvisionPortfolioAction;
use App\Models\Niche;
use App\Models\Theme;
use Database\Seeders\NicheSeeder;
use Database\Seeders\ThemeSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Throwable;

class CraftfolioSetupCommand extends Command
{
    protected $signature = 'craftfolio:setup
        {--name= : Owner and portfolio display name}
        {--email= : Owner login email}
        {--password= : Owner login password (min 8 characters)}
        {--niche= : Niche key (e.g. video_editor, graphic_designer)}
        {--theme= : Theme key (e.g. noir, studio, neon)}
        {--headline= : Optional portfolio headline}
        {--with-starter-pack : Populate niche starter projects, services, skills, and testimonials}
        {--force : Overwrite existing owner and portfolio configuration}';

    protected $description = 'Provision the single-tenant CraftFolio owner account and starter portfolio';

    public function handle(ProvisionPortfolioAction $provisioner, ApplyStarterPackAction $starterPack): int
    {
        if (! Niche::query()->exists()) {
            (new NicheSeeder)->run();
        }
        if (! Theme::query()->exists()) {
            (new ThemeSeeder)->run();
        }

        $nicheKeys = Niche::query()->pluck('key')->all();
        $themeKeys = Theme::query()->where('is_active', true)->pluck('key')->all();

        $name = $this->option('name') ?: $this->ask('Owner / Brand Name');
        $email = $this->option('email') ?: $this->ask('Owner Login Email');
        $password = $this->option('password') ?: $this->secret('Owner Password (min 8 chars)');
        $niche = $this->option('niche') ?: $this->choice('Select Niche', $nicheKeys, 0);
        $theme = $this->option('theme') ?: $this->choice('Select Theme', $themeKeys, 0);
        $headline = $this->option('headline');

        $validator = Validator::make([
            'name' => $name,
            'email' => $email,
            'password' => $password,
            'niche' => $niche,
            'theme' => $theme,
        ], [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'password' => ['required', 'string', 'min:8'],
            'niche' => ['required', 'string'],
            'theme' => ['required', 'string'],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        try {
            $portfolio = $provisioner->execute([
                'name' => (string) $name,
                'email' => (string) $email,
                'password' => (string) $password,
                'niche' => (string) $niche,
                'theme' => (string) $theme,
                'headline' => $headline ? (string) $headline : null,
                'force' => (bool) $this->option('force'),
            ]);
            if ($this->option('with-starter-pack')) {
                $applied = $starterPack->execute($portfolio, (string) $niche, (bool) $this->option('force'));
                $portfolio = $applied['portfolio'];
            }
        } catch (Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }

        $this->info('CraftFolio provisioned successfully!');
        $this->table(
            ['Field', 'Value'],
            [
                ['Owner', "{$portfolio->user->name} <{$portfolio->user->email}>"],
                ['Portfolio', "{$portfolio->display_name} ({$portfolio->ulid})"],
                ['Niche', $portfolio->niche->label],
                ['Theme', $portfolio->theme->name],
                ['Sections', (string) $portfolio->sections->count()],
            ]
        );

        return self::SUCCESS;
    }
}
