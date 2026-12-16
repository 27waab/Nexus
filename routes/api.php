<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\AuthController;

Route::post('/register', [AuthController::class, 'register']);

Route::post('/login', [AuthController::class, 'login']);

Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware('auth:sanctum');

Route::get('/me', [AuthController::class, 'me'])
    ->middleware('auth:sanctum');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/employees', [EmployeeController::class, 'store'])
    ->middleware(['auth:sanctum', 'permission:create-employee']);

Route::get('/employees', [EmployeeController::class, 'index'])
    ->middleware(['auth:sanctum', 'permission:view-employees']);

Route::get('/employees/{id}', [EmployeeController::class, 'show'])
    ->middleware(['auth:sanctum', 'permission:view-employees']);

Route::put('/employees/{id}', [EmployeeController::class, 'update'])
    ->middleware(['auth:sanctum', 'permission:update-employee']);

Route::delete('/employees/{id}', [EmployeeController::class, 'destroy'])
    ->middleware(['auth:sanctum', 'permission:delete-employee']);