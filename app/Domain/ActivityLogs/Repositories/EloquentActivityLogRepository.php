<?php

namespace App\Domain\ActivityLogs\Repositories;

use App\Models\ActivityLog;
use Illuminate\Support\Collection;

class EloquentActivityLogRepository implements ActivityLogRepositoryInterface
{
    public function latestForIndex(int $limit = 250): Collection
    {
        return ActivityLog::query()
            ->with(['user:id,username,first_name,last_name', 'contentType:id,app_label,model'])
            ->orderByDesc('action_time')
            ->limit($limit)
            ->get();
    }
}
