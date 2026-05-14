<?php

namespace App\Http\Controllers;

use App\Domain\Dashboard\Services\DashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly DashboardService $dashboardService,
    ) {
    }

    public function __invoke(Request $request): Response
    {
        $payload = $this->dashboardService->overview($request->user());

        return Inertia::render('Dashboard', [
            'stats' => $payload['stats'],
            'visibility' => $payload['visibility'],
        ]);
    }
}
