<?php

use App\Http\Controllers\CctvApiController;
use App\Http\Controllers\DvrProxyController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => view('app'));
Route::get('/rebuild-pam', fn () => view('app'));

Route::prefix('api')->group(function () {
    Route::get('/bootstrap', [CctvApiController::class, 'bootstrap']);
    Route::post('/login', [CctvApiController::class, 'login']);
    Route::post('/logout', [CctvApiController::class, 'logout']);

    Route::put('/cameras/{slug}', [CctvApiController::class, 'updateCamera']);
    Route::post('/cameras/{slug}/toggle-status', [CctvApiController::class, 'toggleCamera']);
    Route::post('/activities', [CctvApiController::class, 'storeActivity']);
    Route::post('/activities/mark-read', [CctvApiController::class, 'markActivitiesRead']);
    Route::put('/settings', [CctvApiController::class, 'updateSettings']);
});

Route::prefix('cctv-dvr')->group(function () {
    Route::get('/status', [DvrProxyController::class, 'status']);
    Route::post('/config', [DvrProxyController::class, 'config']);
    Route::get('/{slug}/live.m3u8', [DvrProxyController::class, 'livePlaylist']);
    Route::get('/{slug}/asset', [DvrProxyController::class, 'proxyAsset']);
    Route::get('/{slug}/playlist.m3u8', [DvrProxyController::class, 'vodPlaylist']);
    Route::get('/{slug}/seg/{file}', [DvrProxyController::class, 'serveSegment']);
    Route::get('/{slug}/download', [DvrProxyController::class, 'download']);
});
