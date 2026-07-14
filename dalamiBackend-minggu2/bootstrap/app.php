<?php

use App\Http\Middleware\LogRequestMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

// use Illuminate\Support\Facades\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(append: [
            LogRequestMiddleware::class, ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //     $exceptions->render(function (\Illuminate\Database\Eloquent\ModelNotFoundException $e, Request $request) {
        //         if ($request->is('api/*')) {
        //             return response()->json([
        //                 'message' => 'Data yang kamu cari tidak ditemukan.',
        //             ], 404);
        //         }
        //     });

        //     $exceptions->render(function (\Illuminate\Auth\Access\AuthorizationException $e, Request $request) {
        //         if ($request->is('api/*')) {
        //             return response()->json([
        //                 'message' => 'Kamu tidak punya akses untuk melakukan ini.',
        //             ], 403);
        //         }
        //     });

        //     $exceptions->render(function (\Illuminate\Validation\ValidationException $e, Request $request) {
        //         if ($request->is('api/*')) {
        //             return response()->json([
        //                 'message' => 'Data yang kamu kirim tidak valid.',
        //                 'errors' => $e->errors(),
        //             ], 422);
        //         }
        //     });

        //     $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, Request $request) {
        //     if ($request->is('api/*')) {
        //         return response()->json([
        //             'message' => 'Endpoint tidak ditemukan.',
        //         ], 404);
        //     }
        // });

        //     $exceptions->render(function (\Throwable $e, Request $request) {
        //         if ($request->is('api/*') && ! app()->environment('local')) {
        //             return response()->json([
        //                 'message' => 'Terjadi kesalahan pada server.',
        //             ], 500);
        //         }
        //     });
    })->create();
