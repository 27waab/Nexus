<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/employees', function () {
    return response()->json([
        'message' => 'Employee creation endpoint reached successfully.'
    ]);
})->middleware(['auth:sanctum', 'permission:create-employee']);