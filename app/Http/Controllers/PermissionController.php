<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Models\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PermissionController extends Controller
{
    use AuthorizesAclAccess;

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_permissions');

        return Inertia::render('Permissions/Index', [
            'permissions' => Permission::query()
                ->with(['contentType:id,app_label,model', 'groups:id,name', 'users:id,username,first_name,last_name'])
                ->withCount(['groups', 'users'])
                ->orderBy('content_type_id')
                ->orderBy('codename')
                ->get()
                ->map(fn (Permission $permission) => [
                    'id' => $permission->id,
                    'name' => $permission->name,
                    'codename' => $permission->codename,
                    'content_type' => $permission->contentType ? [
                        'id' => $permission->contentType->id,
                        'app_label' => $permission->contentType->app_label,
                        'model' => $permission->contentType->model,
                    ] : null,
                    'groups_count' => $permission->groups_count,
                    'users_count' => $permission->users_count,
                    'groups' => $permission->groups->pluck('name')->values(),
                    'users' => $permission->users->map(fn ($user) => $user->name)->values(),
                ]),
        ]);
    }
}
