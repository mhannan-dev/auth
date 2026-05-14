<?php

namespace App\Domain\Dashboard\Repositories;

use App\Models\ActivityLog;
use App\Models\ContentType;
use App\Models\Group;
use App\Models\Permission;
use App\Models\User;

class EloquentDashboardRepository implements DashboardRepositoryInterface
{
    public function totalUsers(): int
    {
        return User::query()->count();
    }

    public function activeUsers(): int
    {
        return User::query()->where('is_active', true)->count();
    }

    public function staffUsers(): int
    {
        return User::query()->where('is_staff', true)->count();
    }

    public function groupsCount(): int
    {
        return Group::query()->count();
    }

    public function permissionsCount(): int
    {
        return Permission::query()->count();
    }

    public function contentTypesCount(): int
    {
        return ContentType::query()->count();
    }

    public function activityLogsCount(): int
    {
        return ActivityLog::query()->count();
    }
}
