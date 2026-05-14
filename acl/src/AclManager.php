<?php

namespace Acl;

use Acl\Models\Group;
use Acl\Models\Permission;
use Acl\Models\User;
use Acl\Models\ContentType;

class AclManager
{
    public function user(int $id): ?User
    {
        return User::find($id);
    }

    public function createUser(array $data): User
    {
        return User::create($data);
    }

    public function createGroup(array $data): Group
    {
        return Group::create($data);
    }

    public function createPermission(string $name, string $codename, string $appLabel, string $model): Permission
    {
        $contentType = ContentType::firstOrCreate(
            ['app_label' => $appLabel, 'model' => $model],
            ['id' => ContentType::max('id') + 1]
        );

        return Permission::create([
            'id' => Permission::max('id') + 1,
            'name' => $name,
            'content_type_id' => $contentType->id,
            'codename' => $codename,
        ]);
    }

    public function assignPermissionToUser(User|int $user, Permission|int|string $permission): void
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        $permission = $this->resolvePermission($permission);

        if (!$user->permissions->contains($permission->id)) {
            $user->permissions()->attach($permission->id);
        }
    }

    public function removePermissionFromUser(User|int $user, Permission|int|string $permission): void
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        $permission = $this->resolvePermission($permission);

        $user->permissions()->detach($permission->id);
    }

    public function assignGroupToUser(User|int $user, Group|int|string $group): void
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        $group = $this->resolveGroup($group);

        if (!$user->groups->contains($group->id)) {
            $user->groups()->attach($group->id);
        }
    }

    public function removeGroupFromUser(User|int $user, Group|int|string $group): void
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        $group = $this->resolveGroup($group);

        $user->groups()->detach($group->id);
    }

    public function assignPermissionToGroup(Group|int|string $group, Permission|int|string $permission): void
    {
        $group = $this->resolveGroup($group);
        $permission = $this->resolvePermission($permission);

        if (!$group->permissions->contains($permission->id)) {
            $group->permissions()->attach($permission->id);
        }
    }

    public function removePermissionFromGroup(Group|int|string $group, Permission|int|string $permission): void
    {
        $group = $this->resolveGroup($group);
        $permission = $this->resolvePermission($permission);

        $group->permissions()->detach($permission->id);
    }

    public function userHasPermission(User|int $user, string $codename): bool
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        return $user->hasPermission($codename);
    }

    public function userHasAnyPermission(User|int $user, array $codenames): bool
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        return $user->hasAnyPermission($codenames);
    }

    public function userHasAllPermissions(User|int $user, array $codenames): bool
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        return $user->hasAllPermissions($codenames);
    }

    public function getGroupByName(string $name): ?Group
    {
        return Group::where('name', $name)->first();
    }

    public function getPermissionByCodename(string $codename): ?Permission
    {
        return Permission::where('codename', $codename)->first();
    }

    public function getAllPermissionsForUser(User|int $user): array
    {
        $user = is_int($user) ? User::findOrFail($user) : $user;
        return $user->allPermissions();
    }

    private function resolvePermission(Permission|int|string $permission): Permission
    {
        if ($permission instanceof Permission) {
            return $permission;
        }
        if (is_int($permission)) {
            return Permission::findOrFail($permission);
        }
        return Permission::where('codename', $permission)->firstOrFail();
    }

    private function resolveGroup(Group|int|string $group): Group
    {
        if ($group instanceof Group) {
            return $group;
        }
        if (is_int($group)) {
            return Group::findOrFail($group);
        }
        return Group::where('name', $group)->firstOrFail();
    }
}
