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
class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $canViewUsers = $user?->hasPermission('manage_users') ?? false;
        $canViewGroups = $user?->hasPermission('manage_groups') ?? false;
        $canViewPermissions = $user?->hasPermission('manage_permissions') ?? false;
        $canViewContentTypes = $canViewPermissions;
        $canViewActivityLogs = $user?->hasPermission('view_activity_logs') ?? false;

        return Inertia::render('Dashboard', [
            'stats' => [
                'total_users' => $canViewUsers ? User::query()->count() : null,
                'active_users' => $canViewUsers ? User::query()->where('is_active', true)->count() : null,
                'staff_users' => $canViewUsers ? User::query()->where('is_staff', true)->count() : null,
                'groups' => $canViewGroups ? Group::query()->count() : null,
                'permissions' => $canViewPermissions ? Permission::query()->count() : null,
                'content_types' => $canViewContentTypes ? ContentType::query()->count() : null,
                'activity_logs' => $canViewActivityLogs ? ActivityLog::query()->count() : null,
            ],
            'visibility' => [
                'users' => $canViewUsers,
                'groups' => $canViewGroups,
                'permissions' => $canViewPermissions,
                'contentTypes' => $canViewContentTypes,
                'activityLogs' => $canViewActivityLogs,
            ],
        ]);
    }
}
