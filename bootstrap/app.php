<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Support\Exceptions\DomainOperationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Support\Facades\Log;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->report(function (DomainOperationException $exception): void {
            Log::channel('structured')->warning('domain.operation_failed', [
                'message' => $exception->getMessage(),
                'status' => $exception->status(),
                ...$exception->context(),
            ]);
        });

        $exceptions->render(function (DomainOperationException $exception, Request $request) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => $exception->getMessage(),
                    'errors' => [
                        'general' => [$exception->getMessage()],
                    ],
                ], $exception->status());
            }

            return back()
                ->withInput()
                ->withErrors(['general' => $exception->getMessage()]);
        });
    })->create();
