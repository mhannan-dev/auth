<?php

namespace App\Domain\Groups\Repositories;

use App\Models\Group;
use App\Models\Permission;
use Illuminate\Support\Collection;

class EloquentGroupRepository implements GroupRepositoryInterface
{
    public function paginateForIndex(): Collection
    {
        return Group::query()
            ->with(['permissions:id,name,codename', 'users:id,username,first_name,last_name'])
            ->withCount(['permissions', 'users'])
            ->orderBy('name')
            ->get();
    }

    public function availablePermissions(): Collection
    {
        return Permission::query()
            ->with('contentType:id,app_label,model')
            ->orderBy('codename')
            ->get();
    }
}
