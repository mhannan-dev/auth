<?php

namespace App\Domain\ActivityLogs\Services;

use App\Domain\ActivityLogs\Repositories\ActivityLogRepositoryInterface;
use App\Models\ActivityLog;
use Illuminate\Support\Collection;

class ActivityLogQueryService
{
    public function __construct(
        private readonly ActivityLogRepositoryInterface $repository,
    ) {
    }

    /**
     * @return Collection<int, array<string, mixed>>
     */
    public function index(): Collection
    {
        return $this->repository
            ->latestForIndex()
            ->map(fn (ActivityLog $activityLog, int $_key) => [
                'id' => $activityLog->id,
                'action_time' => optional($activityLog->action_time)?->toDateTimeString(),
                'object_id' => $activityLog->object_id,
                'object_repr' => $activityLog->object_repr,
                'action_flag' => $activityLog->action_flag,
                'change_message' => $activityLog->change_message,
                'user' => $activityLog->user ? [
                    'id' => $activityLog->user->id,
                    'name' => $activityLog->user->name,
                    'username' => $activityLog->user->username,
                ] : null,
                'content_type' => $activityLog->contentType ? [
                    'id' => $activityLog->contentType->id,
                    'app_label' => $activityLog->contentType->app_label,
                    'model' => $activityLog->contentType->model,
                ] : null,
            ]);
    }
}
