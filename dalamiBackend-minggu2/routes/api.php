<?php

// use App\Http\Controllers\AuthController;
// use App\Http\Controllers\ProjectController;
// use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

// Route::middleware('auth:sanctum')->group(function () {
//     Route::apiResource('projects', ProjectController::class);
//     Route::apiResource('tasks', TaskController::class);
// });
// Route::get('/projects-slow', [ProjectController::class, 'indexSlow']);
// Route::get('/projects-fast', [ProjectController::class, 'indexFast']);

// Route::post('/register', [AuthController::class, 'register']);
// Route::post('/login', [AuthController::class, 'login']);

// Route::middleware('auth:sanctum')->group(function () {
//     Route::post('/logout', [AuthController::class, 'logout']);
// });

Route::prefix('v1')->group(base_path('routes/api_v1.php'));
