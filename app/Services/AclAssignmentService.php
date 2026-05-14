<?php

namespace App\Services;

use App\Models\Group;
use App\Models\User;

class AclAssignmentService
{
    public function syncUserAccess(User $user, array $groupIds, array $permissionIds): void
    {
        $user->groups()->sync($groupIds);
        $user->permissions()->sync($permissionIds);
    }

    public function syncGroupPermissions(Group $group, array $permissionIds): void
    {
        $group->permissions()->sync($permissionIds);
    }
}
