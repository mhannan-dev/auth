<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Models\ContentType;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContentTypeController extends Controller
{
    use AuthorizesAclAccess;

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'manage_permissions');

        return Inertia::render('ContentTypes/Index', [
            'contentTypes' => ContentType::query()
                ->with(['permissions:id,name,codename,content_type_id'])
                ->withCount('permissions')
                ->orderBy('app_label')
                ->orderBy('model')
                ->get()
                ->map(fn (ContentType $contentType) => [
                    'id' => $contentType->id,
                    'app_label' => $contentType->app_label,
                    'model' => $contentType->model,
                    'permissions_count' => $contentType->permissions_count,
                    'permissions' => $contentType->permissions->map(fn ($permission) => [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'codename' => $permission->codename,
                    ])->values(),
                ]),
        ]);
    }
}
