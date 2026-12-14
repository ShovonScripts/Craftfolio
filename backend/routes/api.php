<?php

use App\Http\Controllers\Api\V1\AnalyticsController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BeforeAfterPairController;
use App\Http\Controllers\Api\V1\CatalogController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ClientController;
use App\Http\Controllers\Api\V1\ContactMessageController;
use App\Http\Controllers\Api\V1\InstallerController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\PortfolioController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\PublicPortfolioController;
use App\Http\Controllers\Api\V1\SectionController;
use App\Http\Controllers\Api\V1\ServiceController;
use App\Http\Controllers\Api\V1\SkillController;
use App\Http\Controllers\Api\V1\SocialLinkController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Controllers\Api\V1\TestimonialController;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

Route::get('/health', function () {
    return response()->json([
        'data' => [
            'status' => 'ok',
            'version' => 'v1',
        ],
    ]);
});

Route::prefix('install')->withoutMiddleware([
    EncryptCookies::class,
    AddQueuedCookiesToResponse::class,
    StartSession::class,
    ShareErrorsFromSession::class,
    ValidateCsrfToken::class,
    EnsureFrontendRequestsAreStateful::class,
])->group(function () {
    Route::get('/status', [InstallerController::class, 'status']);
    Route::post('/test-db', [InstallerController::class, 'testDatabase'])->middleware('throttle:auth');
    Route::post('/run', [InstallerController::class, 'run'])->middleware('throttle:auth');
});

Route::prefix('public')->group(function () {
    Route::get('/niches', [CatalogController::class, 'niches']);
    Route::get('/themes', [CatalogController::class, 'themes']);
    Route::get('/portfolio', [PublicPortfolioController::class, 'show']);
    Route::get('/portfolio/projects', [PublicPortfolioController::class, 'projects']);
    Route::get('/portfolio/projects/{slug}', [PublicPortfolioController::class, 'project']);
    Route::post('/portfolio/contact', [ContactMessageController::class, 'submit'])
        ->middleware('throttle:contact');
    Route::post('/portfolio/events', [AnalyticsController::class, 'record'])
        ->middleware('throttle:events');
    Route::get('/sitemap', [PublicPortfolioController::class, 'sitemap']);
});

Route::prefix('auth')->middleware('throttle:auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

Route::middleware(['auth:sanctum', 'throttle:api'])->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::patch('/auth/password', [AuthController::class, 'updatePassword'])
        ->middleware('throttle:auth');
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/portfolio', [PortfolioController::class, 'show']);
    Route::post('/portfolio', [PortfolioController::class, 'store']);
    Route::patch('/portfolio', [PortfolioController::class, 'update']);
    Route::post('/portfolio/publish', [PortfolioController::class, 'publish']);
    Route::post('/portfolio/unpublish', [PortfolioController::class, 'unpublish']);
    Route::get('/portfolio/presets', [PortfolioController::class, 'presets']);
    Route::post('/portfolio/apply-preset', [PortfolioController::class, 'applyPreset']);
    Route::get('/portfolio/sections', [SectionController::class, 'index']);
    Route::put('/portfolio/sections', [SectionController::class, 'update']);

    Route::prefix('media')->group(function () {
        Route::middleware('throttle:uploads')->group(function () {
            Route::post('/uploads/sign', [MediaController::class, 'sign']);
            Route::post('/', [MediaController::class, 'store']);
        });
        Route::post('/oembed', [MediaController::class, 'oembed']);
        Route::get('/{mediaAsset:ulid}', [MediaController::class, 'show']);
        Route::delete('/{mediaAsset:ulid}', [MediaController::class, 'destroy']);
    });

    Route::put('/projects/reorder', [ProjectController::class, 'reorder']);
    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::get('/projects/{project:ulid}', [ProjectController::class, 'show']);
    Route::patch('/projects/{project:ulid}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project:ulid}', [ProjectController::class, 'destroy']);
    Route::post('/projects/{project:ulid}/media', [ProjectController::class, 'attachMedia']);
    Route::put('/projects/{project:ulid}/media/reorder', [ProjectController::class, 'reorderMedia']);
    Route::delete('/projects/{project:ulid}/media/{mediaAsset:ulid}', [ProjectController::class, 'detachMedia'])
        ->withoutScopedBindings();
    Route::post('/projects/{project:ulid}/before-after', [BeforeAfterPairController::class, 'store']);
    Route::patch('/projects/{project:ulid}/before-after/{beforeAfterPair}', [BeforeAfterPairController::class, 'update'])
        ->withoutScopedBindings();
    Route::delete('/projects/{project:ulid}/before-after/{beforeAfterPair}', [BeforeAfterPairController::class, 'destroy'])
        ->withoutScopedBindings();

    Route::put('/categories/reorder', [CategoryController::class, 'reorder']);
    Route::apiResource('categories', CategoryController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::apiResource('tags', TagController::class)->only(['index', 'store', 'update', 'destroy']);

    Route::get('/messages', [ContactMessageController::class, 'index']);
    Route::patch('/messages/{contactMessage}', [ContactMessageController::class, 'update']);
    Route::delete('/messages/{contactMessage}', [ContactMessageController::class, 'destroy']);

    Route::get('/analytics/summary', [AnalyticsController::class, 'summary']);
    Route::get('/analytics/top-projects', [AnalyticsController::class, 'topProjects']);

    foreach ([
        'services' => ServiceController::class,
        'testimonials' => TestimonialController::class,
        'clients' => ClientController::class,
        'skills' => SkillController::class,
        'social-links' => SocialLinkController::class,
    ] as $uri => $controller) {
        Route::put("/{$uri}/reorder", [$controller, 'reorder']);
        Route::get("/{$uri}", [$controller, 'index']);
        Route::post("/{$uri}", [$controller, 'store']);
        Route::patch("/{$uri}/{id}", [$controller, 'update'])->whereNumber('id');
        Route::delete("/{$uri}/{id}", [$controller, 'destroy'])->whereNumber('id');
    }
});
