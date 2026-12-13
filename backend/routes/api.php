<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CatalogController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\PortfolioController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'data' => [
            'status' => 'ok',
            'version' => 'v1',
        ],
    ]);
});

Route::prefix('public')->group(function () {
    Route::get('/niches', [CatalogController::class, 'niches']);
    Route::get('/themes', [CatalogController::class, 'themes']);
});

Route::prefix('auth')->middleware('throttle:auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/portfolio', [PortfolioController::class, 'show']);
    Route::post('/portfolio', [PortfolioController::class, 'store']);
    Route::patch('/portfolio', [PortfolioController::class, 'update']);

    Route::prefix('media')->group(function () {
        Route::middleware('throttle:uploads')->group(function () {
            Route::post('/uploads/sign', [MediaController::class, 'sign']);
            Route::post('/', [MediaController::class, 'store']);
        });
        Route::post('/oembed', [MediaController::class, 'oembed']);
        Route::get('/{mediaAsset:ulid}', [MediaController::class, 'show']);
        Route::delete('/{mediaAsset:ulid}', [MediaController::class, 'destroy']);
    });
});
