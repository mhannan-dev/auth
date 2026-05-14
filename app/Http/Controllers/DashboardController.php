<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\ContentType;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;

class DashboardController extends Controller
{
    use AuthorizesAclAccess;

    public function __invoke(Request $request): Response
    {
        $this->ensurePermission($request, 'view_dashboard');

        return Inertia::render('Dashboard', [
            'stats' => [
                'total_users' => User::query()->count(),
                'active_users' => User::query()->where('is_active', true)->count(),
                'staff_users' => User::query()->where('is_staff', true)->count(),
                'groups' => Group::query()->count(),
                'permissions' => Permission::query()->count(),
                'content_types' => ContentType::query()->count(),
                'activity_logs' => ActivityLog::query()->count(),
            ],
        ]);
    }
}
