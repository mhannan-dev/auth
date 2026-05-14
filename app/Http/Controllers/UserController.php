<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Requests\Acl\SyncUserAccessRequest;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use App\Services\AclAssignmentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    use AuthorizesAclAccess;

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_users');

        return Inertia::render('Users/Index', [
            'users' => User::query()
                ->with(['groups:id,name', 'permissions:id,name,codename'])
                ->orderBy('id')
                ->get()
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'username' => $user->username,
                    'name' => $user->name,
                    'email' => $user->email,
                    'is_active' => $user->is_active,
                    'is_staff' => $user->is_staff,
                    'is_superuser' => $user->is_superuser,
                    'last_login' => optional($user->last_login)?->toDateTimeString(),
                    'date_joined' => optional($user->date_joined)?->toDateTimeString(),
                    'groups' => $user->groups->pluck('name')->values(),
                    'group_ids' => $user->groups->pluck('id')->values(),
                    'permissions' => $user->permissions->map(fn ($permission) => [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'codename' => $permission->codename,
                    ])->values(),
                    'permission_ids' => $user->permissions->pluck('id')->values(),
                    'effective_permissions' => $user->allPermissions()->pluck('codename')->values(),
                ]),
            'availableGroups' => Group::query()
                ->orderBy('name')
                ->get(['id', 'name']),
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
            'canManageAssignments' => $request->user()?->hasAllPermissions([
                'manage_users',
                'manage_groups',
                'manage_permissions',
            ]) ?? false,
        ]);
    }

    public function syncAccess(
        SyncUserAccessRequest $request,
        User $user,
        AclAssignmentService $aclAssignmentService,
    ): RedirectResponse {
        $this->ensureAllPermissions($request, [
            'manage_users',
            'manage_groups',
            'manage_permissions',
        ]);

        $aclAssignmentService->syncUserAccess(
            $user,
            $request->groupIds(),
            $request->permissionIds(),
        );

        return back()->with('status', "Access assignments updated for {$user->name}.");
    }
}
