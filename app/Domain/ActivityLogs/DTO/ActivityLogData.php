<?php

namespace App\Domain\ActivityLogs\DTO;

use App\Models\ActivityLog;

final readonly class ActivityLogData
{
    public function __construct(
        public int $id,
        public string $actionTime,
        public ?string $objectId,
        public string $objectRepr,
        public int $actionFlag,
        public string $changeMessage,
        public int $userId,
        public ?int $contentTypeId,
    ) {
    }

    public static function fromModel(ActivityLog $log): self
    {
        return new self(
            $log->id,
            $log->action_time->toAtomString(),
            $log->object_id,
            $log->object_repr,
            $log->action_flag,
            $log->change_message,
            $log->user_id,
            $log->content_type_id,
        );
    }
}
