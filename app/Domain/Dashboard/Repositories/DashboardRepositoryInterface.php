<?php

namespace App\Domain\Dashboard\Repositories;

interface DashboardRepositoryInterface
{
    public function totalUsers(): int;

    public function activeUsers(): int;

    public function staffUsers(): int;

    public function groupsCount(): int;

    public function permissionsCount(): int;

    public function contentTypesCount(): int;

    public function activityLogsCount(): int;
}
