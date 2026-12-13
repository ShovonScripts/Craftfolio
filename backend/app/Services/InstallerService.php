<?php

namespace App\Services;

use App\Actions\ApplyStarterPackAction;
use App\Actions\ProvisionPortfolioAction;
use App\Models\Niche;
use App\Models\Portfolio;
use App\Models\Theme;
use App\Models\User;
use Database\Seeders\NicheSeeder;
use Database\Seeders\ThemeSeeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use PDO;
use RuntimeException;
use Throwable;

class InstallerService
{
    private const REQUIRED_PHP = '8.2.0';

    /** @var array<int, string> */
    private const REQUIRED_EXTENSIONS = [
        'pdo_mysql',
        'mbstring',
        'openssl',
        'tokenizer',
        'xml',
        'ctype',
        'json',
        'gd',
        'fileinfo',
    ];

    public function __construct(
        private readonly ProvisionPortfolioAction $provisioner,
        private readonly ApplyStarterPackAction $starterPack,
    ) {}

    public function lockFilePath(): string
    {
        return (string) (Config::get('services.installer.lock_path') ?: storage_path('app/craftfolio.installed'));
    }

    public function isInstalled(): bool
    {
        if (File::exists($this->lockFilePath())) {
            return true;
        }

        try {
            return Schema::hasTable('users') && User::query()->exists();
        } catch (Throwable) {
            return false;
        }
    }

    /**
     * @return array{
     *     php_version: string,
     *     php_required: string,
     *     php_ok: bool,
     *     extensions: array<int, array{name: string, loaded: bool}>,
     *     permissions: array<int, array{path: string, writable: bool}>,
     *     all_passed: bool
     * }
     */
    public function requirements(): array
    {
        $phpVersion = PHP_VERSION;
        $phpOk = version_compare($phpVersion, self::REQUIRED_PHP, '>=');

        $extensions = [];
        $allExtensionsOk = true;
        foreach (self::REQUIRED_EXTENSIONS as $ext) {
            $loaded = extension_loaded($ext);
            if (! $loaded) {
                $allExtensionsOk = false;
            }
            $extensions[] = ['name' => $ext, 'loaded' => $loaded];
        }

        $envTarget = File::exists(base_path('.env')) ? base_path('.env') : base_path();
        $permissionTargets = [
            'storage' => storage_path(),
            'storage/app' => storage_path('app'),
            'storage/framework' => storage_path('framework'),
            'storage/logs' => storage_path('logs'),
            'bootstrap/cache' => base_path('bootstrap/cache'),
            '.env' => $envTarget,
        ];

        $permissions = [];
        $allPermissionsOk = true;
        foreach ($permissionTargets as $label => $path) {
            $writable = File::isWritable($path);
            if (! $writable) {
                $allPermissionsOk = false;
            }
            $permissions[] = ['path' => $label, 'writable' => $writable];
        }

        return [
            'php_version' => $phpVersion,
            'php_required' => self::REQUIRED_PHP,
            'php_ok' => $phpOk,
            'extensions' => $extensions,
            'permissions' => $permissions,
            'all_passed' => $phpOk && $allExtensionsOk && $allPermissionsOk,
        ];
    }

    /**
     * @return array{
     *     niches: array<int, array{key: string, label: string, icon: string|null}>,
     *     themes: array<int, array{key: string, name: string, config: array<string, mixed>}>
     * }
     */
    public function catalogOptions(): array
    {
        try {
            if (Schema::hasTable('niches') && Niche::query()->exists()) {
                $niches = Niche::query()
                    ->orderBy('id')
                    ->get(['key', 'label', 'icon'])
                    ->map(fn (Niche $n) => ['key' => $n->key, 'label' => $n->label, 'icon' => $n->icon])
                    ->all();
            } else {
                $niches = $this->fallbackNiches();
            }

            if (Schema::hasTable('themes') && Theme::query()->where('is_active', true)->exists()) {
                $themes = Theme::query()
                    ->where('is_active', true)
                    ->orderBy('id')
                    ->get(['key', 'name', 'config'])
                    ->map(fn (Theme $t) => ['key' => $t->key, 'name' => $t->name, 'config' => $t->config])
                    ->all();
            } else {
                $themes = $this->fallbackThemes();
            }

            return ['niches' => $niches, 'themes' => $themes];
        } catch (Throwable) {
            return [
                'niches' => $this->fallbackNiches(),
                'themes' => $this->fallbackThemes(),
            ];
        }
    }

    /**
     * @param  array{
     *     host: string,
     *     port: int|string,
     *     database: string,
     *     username: string,
     *     password?: string|null,
     *     collation?: string|null
     * }  $db
     * @return array{ok: bool, server_version: string}
     */
    public function testDatabase(array $db): array
    {
        $host = (string) $db['host'];
        $port = (int) $db['port'];
        $database = (string) $db['database'];
        $username = (string) $db['username'];
        $password = (string) ($db['password'] ?? '');
        $collation = (string) ($db['collation'] ?? 'utf8mb4_unicode_ci');

        $dsn = "mysql:host={$host};port={$port};dbname={$database};charset=utf8mb4";

        $pdo = new PDO($dsn, $username, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_TIMEOUT => 5,
        ]);

        $pdo->exec("SET NAMES 'utf8mb4' COLLATE '{$collation}'");
        $version = (string) $pdo->getAttribute(PDO::ATTR_SERVER_VERSION);

        return [
            'ok' => true,
            'server_version' => $version,
        ];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array{
     *     installed: bool,
     *     portfolio: Portfolio,
     *     warnings: array<int, string>,
     *     frontend_env: string,
     *     cron_commands: array<int, string>
     * }
     */
    public function install(array $payload): array
    {
        if ($this->isInstalled()) {
            throw new RuntimeException('CraftFolio is already installed.');
        }

        $warnings = [];
        $appUrl = rtrim((string) ($payload['app_url'] ?? Config::get('app.url', 'http://localhost:8000')), '/');
        $frontendUrl = rtrim((string) ($payload['frontend_url'] ?? Config::get('services.frontend.url') ?: 'http://localhost:3000'), '/');
        $revalidateSecret = (string) ($payload['revalidate_secret'] ?? '');
        if ($revalidateSecret === '') {
            $revalidateSecret = bin2hex(random_bytes(24));
        }

        if (! empty($payload['db']) && is_array($payload['db'])) {
            /** @var array{host: string, port: int|string, database: string, username: string, password?: string|null, collation?: string|null} $db */
            $db = $payload['db'];
            $this->testDatabase($db);

            if (! app()->environment('testing')) {
                $this->writeEnv([
                    'app_url' => $appUrl,
                    'frontend_url' => $frontendUrl,
                    'revalidate_secret' => $revalidateSecret,
                    'db' => $db,
                    'mail' => is_array($payload['mail'] ?? null) ? $payload['mail'] : [],
                ]);
            }

            $this->applyRuntimeDatabaseConfig($db);
            Artisan::call('migrate', ['--force' => true]);
        } else {
            if (! Schema::hasTable('users')) {
                Artisan::call('migrate', ['--force' => true]);
            }
        }

        if (! Niche::query()->exists()) {
            (new NicheSeeder)->run();
        }
        if (! Theme::query()->exists()) {
            (new ThemeSeeder)->run();
        }

        try {
            if (! File::exists(public_path('storage'))) {
                Artisan::call('storage:link');
            }
        } catch (Throwable) {
            $warnings[] = 'Could not create public/storage symlink automatically (symlink() may be disabled on this host). Link backend/storage/app/public to backend/public/storage from cPanel File Manager or Terminal.';
        }

        $portfolio = $this->provisioner->execute([
            'name' => (string) $payload['name'],
            'email' => (string) $payload['email'],
            'password' => (string) $payload['password'],
            'niche' => (string) $payload['niche'],
            'theme' => (string) $payload['theme'],
            'headline' => isset($payload['headline']) && $payload['headline'] !== '' ? (string) $payload['headline'] : null,
            'force' => false,
        ]);

        if (! empty($payload['include_starter_pack'])) {
            $applied = $this->starterPack->execute($portfolio, (string) $payload['niche'], false);
            $portfolio = $applied['portfolio'];
        }

        if (! empty($payload['publish'])) {
            $portfolio->update([
                'is_published' => true,
                'published_at' => now(),
            ]);
            $portfolio = $portfolio->fresh(['user', 'niche', 'theme', 'sections']);
        }

        File::ensureDirectoryExists(dirname($this->lockFilePath()));
        File::put($this->lockFilePath(), json_encode([
            'installed_at' => now()->toIso8601String(),
            'portfolio_ulid' => $portfolio->ulid,
        ], JSON_PRETTY_PRINT));

        $frontendEnv = implode("\n", [
            "NEXT_PUBLIC_API_URL={$appUrl}",
            "NEXT_PUBLIC_SITE_URL={$frontendUrl}",
            "REVALIDATE_SECRET={$revalidateSecret}",
        ]);

        $backendPath = base_path();
        $cronCommands = [
            "* * * * * cd {$backendPath} && /usr/local/bin/php artisan schedule:run >> /dev/null 2>&1",
            "* * * * * cd {$backendPath} && /usr/local/bin/php artisan queue:work --stop-when-empty --max-time=50 >> /dev/null 2>&1",
        ];

        return [
            'installed' => true,
            'portfolio' => $portfolio,
            'warnings' => $warnings,
            'frontend_env' => $frontendEnv,
            'cron_commands' => $cronCommands,
        ];
    }

    /**
     * @param  array{
     *     app_url: string,
     *     frontend_url: string,
     *     revalidate_secret: string,
     *     db: array{host: string, port: int|string, database: string, username: string, password?: string|null, collation?: string|null},
     *     mail?: array<string, mixed>
     * }  $config
     */
    public function writeEnv(array $config): void
    {
        $envPath = base_path('.env');
        $examplePath = base_path('.env.example');

        if (File::exists($envPath)) {
            $contents = File::get($envPath);
        } elseif (File::exists($examplePath)) {
            $contents = File::get($examplePath);
        } else {
            $contents = "APP_NAME=CraftFolio\nAPP_ENV=production\nAPP_KEY=\n";
        }

        $frontendHost = parse_url($config['frontend_url'], PHP_URL_HOST) ?: 'localhost';
        $frontendPort = parse_url($config['frontend_url'], PHP_URL_PORT);
        $statefulHost = $frontendPort ? "{$frontendHost}:{$frontendPort}" : $frontendHost;
        $statefulDomains = str_starts_with($frontendHost, 'www.')
            ? "{$statefulHost},".substr($statefulHost, 4)
            : ($frontendHost === 'localhost' || filter_var($frontendHost, FILTER_VALIDATE_IP)
                ? $statefulHost
                : "{$statefulHost},www.{$statefulHost}");

        $sessionDomain = $frontendHost === 'localhost' || filter_var($frontendHost, FILTER_VALIDATE_IP)
            ? $frontendHost
            : '.'.preg_replace('/^www\./', '', $frontendHost);

        $isHttps = str_starts_with($config['app_url'], 'https://');

        $updates = [
            'APP_ENV' => $isHttps ? 'production' : 'local',
            'APP_DEBUG' => $isHttps ? 'false' : 'true',
            'APP_URL' => $config['app_url'],
            'FRONTEND_URL' => $config['frontend_url'],
            'REVALIDATE_SECRET' => $config['revalidate_secret'],
            'SANCTUM_STATEFUL_DOMAINS' => $statefulDomains,
            'SESSION_DOMAIN' => $sessionDomain,
            'DB_CONNECTION' => 'mysql',
            'DB_HOST' => $config['db']['host'],
            'DB_PORT' => (string) $config['db']['port'],
            'DB_DATABASE' => $config['db']['database'],
            'DB_USERNAME' => $config['db']['username'],
            'DB_PASSWORD' => (string) ($config['db']['password'] ?? ''),
            'DB_COLLATION' => (string) ($config['db']['collation'] ?? 'utf8mb4_unicode_ci'),
            'QUEUE_CONNECTION' => 'database',
            'CACHE_STORE' => 'file',
            'FILESYSTEM_DISK' => 'public',
        ];

        if (! preg_match('/^APP_KEY=base64:[A-Za-z0-9+\/=]+$/m', $contents)) {
            $updates['APP_KEY'] = 'base64:'.base64_encode(random_bytes(32));
        }

        $mail = $config['mail'] ?? [];
        if (! empty($mail['host'])) {
            $updates['MAIL_MAILER'] = 'smtp';
            $updates['MAIL_HOST'] = (string) $mail['host'];
            $updates['MAIL_PORT'] = (string) ($mail['port'] ?? 465);
            $updates['MAIL_USERNAME'] = (string) ($mail['username'] ?? '');
            $updates['MAIL_PASSWORD'] = (string) ($mail['password'] ?? '');
            $updates['MAIL_ENCRYPTION'] = (string) ($mail['encryption'] ?? 'smtps');
            if (! empty($mail['from_address'])) {
                $updates['MAIL_FROM_ADDRESS'] = (string) $mail['from_address'];
            }
        }

        foreach ($updates as $key => $value) {
            $contents = $this->setEnvValue($contents, $key, $value);
        }

        File::put($envPath, $contents);
    }

    /**
     * @param  array{host: string, port: int|string, database: string, username: string, password?: string|null, collation?: string|null}  $db
     */
    private function applyRuntimeDatabaseConfig(array $db): void
    {
        Config::set('database.default', 'mysql');
        Config::set('database.connections.mysql.host', $db['host']);
        Config::set('database.connections.mysql.port', (string) $db['port']);
        Config::set('database.connections.mysql.database', $db['database']);
        Config::set('database.connections.mysql.username', $db['username']);
        Config::set('database.connections.mysql.password', (string) ($db['password'] ?? ''));
        Config::set('database.connections.mysql.collation', (string) ($db['collation'] ?? 'utf8mb4_unicode_ci'));

        DB::purge('mysql');
    }

    private function setEnvValue(string $contents, string $key, string $value): string
    {
        $sanitized = str_replace(["\r", "\n"], '', $value);
        $formatted = $this->formatEnvValue($sanitized);
        $pattern = "/^{$key}=.*$/m";

        if (preg_match($pattern, $contents)) {
            return (string) preg_replace($pattern, "{$key}={$formatted}", $contents);
        }

        return rtrim($contents)."\n{$key}={$formatted}\n";
    }

    private function formatEnvValue(string $value): string
    {
        if ($value === '') {
            return '';
        }

        if (preg_match('/[\s#"\'\\\\$]/', $value)) {
            $escaped = str_replace(['\\', '"'], ['\\\\', '\\"'], $value);

            return "\"{$escaped}\"";
        }

        return $value;
    }

    /**
     * @return array<int, array{key: string, label: string, icon: string|null}>
     */
    private function fallbackNiches(): array
    {
        /** @var array<int, array<string, mixed>> $configured */
        $configured = Config::get('craftfolio_niches', []);
        if ($configured !== []) {
            return array_map(fn (array $item) => [
                'key' => (string) $item['key'],
                'label' => (string) $item['label'],
                'icon' => isset($item['icon']) ? (string) $item['icon'] : null,
            ], $configured);
        }

        return [
            ['key' => 'video_editor', 'label' => 'Video Editor', 'icon' => 'film'],
            ['key' => 'graphic_designer', 'label' => 'Graphic Designer', 'icon' => 'palette'],
        ];
    }

    /**
     * @return array<int, array{key: string, name: string, config: array<string, mixed>}>
     */
    private function fallbackThemes(): array
    {
        return [
            ['key' => 'noir', 'name' => 'Noir', 'config' => ['bg' => '#0A0A0B', 'accent' => '#E5B454']],
            ['key' => 'studio', 'name' => 'Studio', 'config' => ['bg' => '#F4F1EA', 'accent' => '#C92F14']],
            ['key' => 'neon', 'name' => 'Neon', 'config' => ['bg' => '#07070D', 'accent' => '#8C72FF']],
        ];
    }
}
