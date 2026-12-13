<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Install\RunInstallRequest;
use App\Http\Requests\Install\TestDatabaseRequest;
use App\Http\Resources\PortfolioResource;
use App\Services\InstallerService;
use Illuminate\Http\JsonResponse;
use Illuminate\View\View;
use Throwable;

class InstallerController extends Controller
{
    public function __construct(
        private readonly InstallerService $installer,
    ) {}

    public function page(): View
    {
        $installed = $this->installer->isInstalled();
        $catalog = $this->installer->catalogOptions();

        return view('install', [
            'installed' => $installed,
            'requirements' => $this->installer->requirements(),
            'niches' => $catalog['niches'],
            'themes' => $catalog['themes'],
            'defaults' => [
                'app_url' => url('/'),
                'frontend_url' => (string) (config('services.frontend.url') ?: 'http://localhost:3000'),
            ],
        ]);
    }

    public function status(): JsonResponse
    {
        $installed = $this->installer->isInstalled();
        $catalog = $this->installer->catalogOptions();

        return response()->json([
            'data' => [
                'installed' => $installed,
                'requirements' => $installed ? null : $this->installer->requirements(),
                'niches' => $installed ? [] : $catalog['niches'],
                'themes' => $installed ? [] : $catalog['themes'],
            ],
        ]);
    }

    public function testDatabase(TestDatabaseRequest $request): JsonResponse
    {
        if ($this->installer->isInstalled()) {
            return response()->json([
                'message' => 'CraftFolio is already installed.',
            ], 403);
        }

        try {
            $result = $this->installer->testDatabase($request->validated());

            return response()->json([
                'data' => $result,
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'message' => 'Database connection failed: '.$e->getMessage(),
            ], 422);
        }
    }

    public function run(RunInstallRequest $request): JsonResponse
    {
        if ($this->installer->isInstalled()) {
            return response()->json([
                'message' => 'CraftFolio is already installed.',
            ], 403);
        }

        try {
            $result = $this->installer->install($request->validated());

            return response()->json([
                'data' => [
                    'installed' => $result['installed'],
                    'portfolio' => new PortfolioResource($result['portfolio']),
                    'warnings' => $result['warnings'],
                    'frontend_env' => $result['frontend_env'],
                    'cron_commands' => $result['cron_commands'],
                ],
            ], 201);
        } catch (Throwable $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
