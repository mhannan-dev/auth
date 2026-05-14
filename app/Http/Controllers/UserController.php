<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Requests\Acl\SyncUserAccessRequest;
use App\Http\Requests\Users\StoreUserRequest;
use App\Models\ActivityLog;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use App\Services\AclAssignmentService;
use App\Services\ActivityLogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    use AuthorizesAclAccess;

    private function transformUser(User $user): array
    {
        return [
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
        ];
    }

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_users');
        return Inertia::render('Users/Index', [
            'users' => User::query()
                ->with([
                    'groups:id,name',
                    'groups.permissions:id,codename',
                    'permissions:id,name,codename',
                ])
                ->orderBy('id')
                ->get()
                ->map(fn (User $user) => $this->transformUser($user)),
            'canManageAssignments' => $request->user()?->hasAllPermissions(['manage_users', 'manage_groups', 'manage_permissions']) ?? false,
            'currentUserId' => $request->user()?->id,
        ]);
    }

    public function create(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_users');

        return Inertia::render('Users/Create');
    }

    public function store(StoreUserRequest $request): RedirectResponse
    {
        $this->ensurePermission($request, 'manage_users');

        $user = User::query()->create([
            'username' => $request->string('username')->toString(),
            'first_name' => $request->string('first_name')->toString(),
            'last_name' => $request->input('last_name'),
            'email' => $request->string('email')->toString(),
            'password' => $request->string('password')->toString(),
            'is_active' => $request->boolean('is_active', true),
            'is_staff' => $request->boolean('is_staff'),
            'is_superuser' => $request->boolean('is_superuser'),
            'date_joined' => Carbon::now(),
        ]);

        app(ActivityLogService::class)->logCreated($user, "Created user {$user->name}.");

        return to_route('users.index')
            ->with('status', "User {$user->name} created.");
    }

    public function editAccess(Request $request, User $user): Response
    {
        $this->ensureAllPermissions($request, [
            'manage_users',
            'manage_groups',
            'manage_permissions',
        ]);

        $user->load([
            'groups:id,name',
            'groups.permissions:id,codename',
            'permissions:id,name,codename',
        ]);

        return Inertia::render('Users/Access', [
            'user' => $this->transformUser($user),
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

        app(ActivityLogService::class)->logUpdated(
            $user->refresh(),
            "Updated access assignments for {$user->name}.",
        );

        return back()->with('status', "Access assignments updated for {$user->name}.");
    }

    public function destroy(Request $request, User $user): RedirectResponse
    {
        $this->ensurePermission($request, 'manage_users');

        if ($request->user()?->is($user)) {
            return back()->withErrors([
                'general' => 'You cannot delete your own account while signed in.',
            ]);
        }

        DB::transaction(function () use ($user): void {
            $user->groups()->detach();
            $user->permissions()->detach();
            ActivityLog::query()->where('user_id', $user->id)->delete();

            if ($user->avatar_path) {
                $path = parse_url($user->avatar_path, PHP_URL_PATH);

                if (is_string($path) && str_contains($path, '/storage/')) {
                    Storage::disk('public')->delete(ltrim(str_replace('/storage/', '', $path), '/'));
                }
            }

            $user->delete();
        });

        app(ActivityLogService::class)->logDeleted(
            User::class,
            $user->id,
            $user->name,
            "Deleted user {$user->name}.",
        );

        return to_route('users.index')
            ->with('status', "User {$user->name} deleted.");
    }
}
