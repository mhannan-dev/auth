<?php

namespace App\Domain\Users\Repositories;

use App\Models\ActivityLog;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use Illuminate\Support\Collection;

class EloquentUserRepository implements UserRepositoryInterface
{
    public function paginateForIndex(): Collection
    {
        return User::query()
            ->with([
                'groups:id,name',
                'groups.permissions:id,codename',
                'permissions:id,name,codename',
            ])
            ->orderBy('id')
            ->get();
    }

    public function create(array $attributes): User
    {
        return User::query()->create($attributes);
    }

    public function loadWithAccessRelations(User $user): User
    {
        $user->load([
            'groups:id,name',
            'groups.permissions:id,codename',
            'permissions:id,name,codename',
        ]);

        return $user;
    }

    public function availableGroups(): Collection
    {
        return Group::query()
            ->orderBy('name')
            ->get(['id', 'name'])
            ->map(fn (Group $group, int $_key) => [
                'id' => $group->id,
                'name' => $group->name,
            ]);
    }

    public function availablePermissions(): Collection
    {
        return Permission::query()
            ->with('contentType:id,app_label,model')
            ->orderBy('codename')
            ->get();
    }

    public function clearAccess(User $user): void
    {
        $user->groups()->detach();
        $user->permissions()->detach();
    }

    public function deleteActivityLogsForActor(User $user): void
    {
        ActivityLog::query()->where('user_id', $user->id)->delete();
    }

    public function delete(User $user): void
    {
        $user->delete();
    }
}
