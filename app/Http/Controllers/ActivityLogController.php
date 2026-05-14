<?php

namespace App\Http\Controllers;

use App\Domain\ActivityLogs\Services\ActivityLogQueryService;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        private readonly ActivityLogQueryService $activityLogQueryService,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'view_activity_logs');

        return Inertia::render('ActivityLogs/Index', [
            'activityLogs' => $this->activityLogQueryService->index(),
        ]);
    }
}
