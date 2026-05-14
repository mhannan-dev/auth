<?php

namespace App\Domain\Groups\Services;

use App\Domain\Groups\Repositories\GroupRepositoryInterface;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;
use App\Services\AclAssignmentService;
use App\Services\ActivityLogService;
use Illuminate\Support\Collection;

class GroupService
{
    public function __construct(
        private readonly GroupRepositoryInterface $repository,
        private readonly AclAssignmentService $aclAssignmentService,
        private readonly ActivityLogService $activityLogService,
    ) {
    }

    /**
     * @return array{groups: Collection<int, array<string, mixed>>, availablePermissions: Collection<int, array<string, mixed>>}
     */
    public function index(): array
    {
        return [
            'groups' => $this->repository
                ->paginateForIndex()
                ->map(fn (Group $group, int $_key) => [
                    'id' => $group->id,
                    'name' => $group->name,
                    'users_count' => $group->users_count,
                    'permissions_count' => $group->permissions_count,
                    'users' => $group->users->map(fn (User $user, int $_userKey) => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'username' => $user->username,
                    ])->values(),
                    'permissions' => $group->permissions->map(fn (Permission $permission, int $_permissionKey) => [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'codename' => $permission->codename,
                    ])->values(),
                    'permission_ids' => $group->permissions->pluck('id')->values(),
                ]),
            'availablePermissions' => $this->repository
                ->availablePermissions()
                ->map(fn (Permission $permission, int $_key) => [
                    'id' => $permission->id,
                    'name' => $permission->name,
                    'codename' => $permission->codename,
                    'scope' => $permission->contentType
                        ? "{$permission->contentType->app_label}.{$permission->contentType->model}"
                        : 'system',
                ]),
        ];
    }

    /**
     * @param  array<int, int>  $permissionIds
     */
    public function syncPermissions(Group $group, array $permissionIds): void
    {
        $this->aclAssignmentService->syncGroupPermissions($group, $permissionIds);

        $this->activityLogService->logUpdated(
            $group->refresh(),
            "Updated permissions for group {$group->name}.",
        );
    }
}
