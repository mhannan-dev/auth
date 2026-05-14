<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Requests\Acl\SyncGroupPermissionsRequest;
use App\Models\Group;
use App\Models\Permission;
use App\Services\AclAssignmentService;
use App\Services\ActivityLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GroupController extends Controller
{
    use AuthorizesAclAccess;

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_groups');

        return Inertia::render('Groups/Index', [
            'groups' => Group::query()
                ->with(['permissions:id,name,codename', 'users:id,username,first_name,last_name'])
                ->withCount(['permissions', 'users'])
                ->orderBy('name')
                ->get()
                ->map(fn (Group $group) => [
                    'id' => $group->id,
                    'name' => $group->name,
                    'users_count' => $group->users_count,
                    'permissions_count' => $group->permissions_count,
                    'users' => $group->users->map(fn ($user) => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'username' => $user->username,
                    ])->values(),
                    'permissions' => $group->permissions->map(fn ($permission) => [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'codename' => $permission->codename,
                    ])->values(),
                    'permission_ids' => $group->permissions->pluck('id')->values(),
                ]),
            'availablePermissions' => Permission::query()
                ->with('contentType:id,app_label,model')
                ->orderBy('codename')
                ->get()
                ->map(fn (Permission $permission) => [
                    'id' => $permission->id,
                    'name' => $permission->name,
                    'codename' => $permission->codename,
                    'scope' => $permission->contentType
                        ? "{$permission->contentType->app_label}.{$permission->contentType->model}"
                        : 'system',
                ]),
            'canManagePermissions' => $request->user()?->hasAllPermissions([
                'manage_groups',
                'manage_permissions',
            ]) ?? false,
        ]);
    }

    public function syncPermissions(
        SyncGroupPermissionsRequest $request,
        Group $group,
        AclAssignmentService $aclAssignmentService,
    ): RedirectResponse {
        $this->ensureAllPermissions($request, [
            'manage_groups',
            'manage_permissions',
        ]);

        $aclAssignmentService->syncGroupPermissions($group, $request->permissionIds());

        app(ActivityLogService::class)->logUpdated(
            $group->refresh(),
            "Updated permissions for group {$group->name}.",
        );

        return back()->with('status', "Permissions updated for group {$group->name}.");
    }
}
