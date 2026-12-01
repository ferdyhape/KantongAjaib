<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\LogController;
use App\Http\Controllers\NeedController;
use App\Http\Controllers\PocketController;
use App\Http\Controllers\SettingsController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/settings', [SettingsController::class, 'show']);
    Route::put('/settings', [SettingsController::class, 'update']);
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::post('/categories/{id}/archive', [CategoryController::class, 'archive']);
    Route::post('/categories/{id}/restore', [CategoryController::class, 'restore']);
    Route::get('/needs', [NeedController::class, 'index']);
    Route::post('/needs', [NeedController::class, 'store']);
    Route::put('/needs/{id}', [NeedController::class, 'update']);
    Route::post('/needs/{id}/archive', [NeedController::class, 'archive']);
    Route::post('/needs/{id}/restore', [NeedController::class, 'restore']);
    Route::get('/pockets', [PocketController::class, 'index']);
    Route::get('/log', [LogController::class, 'index']);
    Route::get('/backup/sql', [BackupController::class, 'sql']);
    Route::get('/backup/csv', [BackupController::class, 'csv']);
});
