<?php

namespace App\Http\Controllers;

use App\Domain\Groups\Services\GroupService;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Http\Requests\Acl\SyncGroupPermissionsRequest;
use App\Models\Group;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GroupController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        private readonly GroupService $groupService,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_groups');

        $payload = $this->groupService->index();

        return Inertia::render('Groups/Index', [
            'groups' => $payload['groups'],
            'availablePermissions' => $payload['availablePermissions'],
            'canManagePermissions' => $request->user()?->hasAllPermissions([
                'manage_groups',
                'manage_permissions',
            ]) ?? false,
        ]);
    }

    public function syncPermissions(
        SyncGroupPermissionsRequest $request,
        Group $group,
    ): RedirectResponse {
        $this->ensureAllPermissions($request, [
            'manage_groups',
            'manage_permissions',
        ]);

        $this->groupService->syncPermissions($group, $request->permissionIds());

        return back()->with('status', "Permissions updated for group {$group->name}.");
    }
}
