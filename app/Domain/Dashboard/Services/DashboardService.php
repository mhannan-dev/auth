<?php

namespace App\Domain\Dashboard\Services;

use App\Domain\Dashboard\Repositories\DashboardRepositoryInterface;
use App\Models\User;

class DashboardService
{
    public function __construct(
        private readonly DashboardRepositoryInterface $repository,
    ) {
    }

    /**
     * @return array{stats: array<string, int|null>, visibility: array<string, bool>}
     */
    public function overview(?User $user): array
    {
        $canViewUsers = $user?->hasPermission('manage_users') ?? false;
        $canViewGroups = $user?->hasPermission('manage_groups') ?? false;
        $canViewPermissions = $user?->hasPermission('manage_permissions') ?? false;
        $canViewContentTypes = $canViewPermissions;
        $canViewActivityLogs = $user?->hasPermission('view_activity_logs') ?? false;

        return [
            'stats' => [
                'total_users' => $canViewUsers ? $this->repository->totalUsers() : null,
                'active_users' => $canViewUsers ? $this->repository->activeUsers() : null,
                'staff_users' => $canViewUsers ? $this->repository->staffUsers() : null,
                'groups' => $canViewGroups ? $this->repository->groupsCount() : null,
                'permissions' => $canViewPermissions ? $this->repository->permissionsCount() : null,
                'content_types' => $canViewContentTypes ? $this->repository->contentTypesCount() : null,
                'activity_logs' => $canViewActivityLogs ? $this->repository->activityLogsCount() : null,
            ],
            'visibility' => [
                'users' => $canViewUsers,
                'groups' => $canViewGroups,
                'permissions' => $canViewPermissions,
                'contentTypes' => $canViewContentTypes,
                'activityLogs' => $canViewActivityLogs,
            ],
        ];
    }
}
