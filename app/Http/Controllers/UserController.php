<?php

namespace App\Http\Controllers;

use App\Domain\Users\Services\UserService;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Requests\Acl\SyncUserAccessRequest;
use App\Http\Requests\Users\StoreUserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        private readonly UserService $userService,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_users');

        return Inertia::render('Users/Index', [
            'users' => $this->userService->index(),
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

        $user = $this->userService->create([
            'username' => $request->string('username')->toString(),
            'first_name' => $request->string('first_name')->toString(),
            'last_name' => $request->input('last_name'),
            'email' => $request->string('email')->toString(),
            'password' => $request->string('password')->toString(),
            'is_active' => $request->boolean('is_active', true),
            'is_staff' => $request->boolean('is_staff'),
            'is_superuser' => $request->boolean('is_superuser'),
        ]);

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

        $payload = $this->userService->accessEditor($user);

        return Inertia::render('Users/Access', [
            'user' => $payload['user'],
            'availableGroups' => $payload['availableGroups'],
            'availablePermissions' => $payload['availablePermissions'],
        ]);
    }

    public function syncAccess(
        SyncUserAccessRequest $request,
        User $user,
    ): RedirectResponse {
        $this->ensureAllPermissions($request, [
            'manage_users',
            'manage_groups',
            'manage_permissions',
        ]);

        $this->userService->syncAccess(
            $user,
            $request->groupIds(),
            $request->permissionIds(),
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

        $this->userService->delete($user);

        return to_route('users.index')
            ->with('status', "User {$user->name} deleted.");
    }
}
