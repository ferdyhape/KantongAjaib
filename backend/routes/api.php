<?php

use App\Http\Controllers\AllotmentController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BackupController;
use App\Http\Controllers\BillController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\LoanController;
use App\Http\Controllers\LogController;
use App\Http\Controllers\NeedController;
use App\Http\Controllers\PeriodClosingController;
use App\Http\Controllers\PocketController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\TransferController;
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
    Route::post('/pockets', [PocketController::class, 'store']);
    Route::put('/pockets/{id}', [PocketController::class, 'update']);
    Route::post('/pockets/{id}/archive', [PocketController::class, 'archive']);
    Route::post('/pockets/{id}/restore', [PocketController::class, 'restore']);
    Route::post('/pockets/{id}/withdraw', [TransferController::class, 'withdraw']);
    Route::post('/transfers', [TransferController::class, 'store']);
    Route::get('/allotments/current', [AllotmentController::class, 'current']);
    Route::post('/allotments', [AllotmentController::class, 'store']);
    Route::delete('/allotments/{id}', [AllotmentController::class, 'destroy']);
    Route::post('/allotments/{id}/items', [AllotmentController::class, 'addItem']);
    Route::put('/allotments/{id}/items/{itemId}', [AllotmentController::class, 'updateItem']);
    Route::delete('/allotments/{id}/items/{itemId}', [AllotmentController::class, 'destroyItem']);
    Route::post('/allotments/{id}/approve', [AllotmentController::class, 'approve']);
    Route::post('/allotments/{id}/template', [AllotmentController::class, 'saveTemplate']);
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::get('/transactions/notes', [TransactionController::class, 'notes']);
    Route::post('/transactions/preview', [TransactionController::class, 'preview']);
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::post('/transactions/{id}/reverse', [TransactionController::class, 'reverse']);
    Route::get('/bills', [BillController::class, 'index']);
    Route::put('/bills/{needId}/due', [BillController::class, 'due']);
    Route::get('/loans', [LoanController::class, 'index']);
    Route::post('/loans/repay', [LoanController::class, 'repay']);
    Route::get('/period/close', [PeriodClosingController::class, 'preview']);
    Route::post('/period/close', [PeriodClosingController::class, 'close']);
    Route::get('/period/closings', [PeriodClosingController::class, 'index']);
    Route::get('/period/closings/{id}', [PeriodClosingController::class, 'show']);
    Route::get('/period/closings/{id}/csv', [PeriodClosingController::class, 'csv']);
    Route::get('/log', [LogController::class, 'index']);
    Route::get('/backup/sql', [BackupController::class, 'sql']);
    Route::get('/backup/csv', [BackupController::class, 'csv']);
});
