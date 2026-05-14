<?php

namespace App\Domain\Permissions\Repositories;

use App\Models\Permission;
use Illuminate\Support\Collection;

class EloquentPermissionRepository implements PermissionRepositoryInterface
{
    public function paginateForIndex(): Collection
    {
        return Permission::query()
            ->with(['contentType:id,app_label,model', 'groups:id,name', 'users:id,username,first_name,last_name'])
            ->withCount(['groups', 'users'])
            ->orderBy('content_type_id')
            ->orderBy('codename')
            ->get();
    }
}
