<?php

namespace App\Http\Controllers;

use App\Domain\Permissions\Services\PermissionService;
use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PermissionController extends Controller
{
    use AuthorizesAclAccess;

    public function __construct(
        private readonly PermissionService $permissionService,
    ) {
    }

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_permissions');

        return Inertia::render('Permissions/Index', [
            'permissions' => $this->permissionService->index(),
        ]);
    }
}
