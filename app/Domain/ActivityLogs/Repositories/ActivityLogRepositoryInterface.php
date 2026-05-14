<?php

namespace App\Domain\ActivityLogs\Repositories;

use App\Models\ActivityLog;
use Illuminate\Support\Collection;

interface ActivityLogRepositoryInterface
{
    /**
     * @return Collection<int, ActivityLog>
     */
    public function latestForIndex(int $limit = 250): Collection;
}
