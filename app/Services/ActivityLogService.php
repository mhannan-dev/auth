<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\ContentType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class ActivityLogService
{
    public function logCreated(Model $subject, string $message): void
    {
        $this->log($subject, ActivityLog::ACTION_CREATE, $message);
    }

    public function logUpdated(Model $subject, string $message): void
    {
        $this->log($subject, ActivityLog::ACTION_UPDATE, $message);
    }

    public function logDeleted(string $modelClass, string|int|null $objectId, string $objectRepresentation, string $message): void
    {
        $this->write(
            modelClass: $modelClass,
            objectId: $objectId,
            objectRepresentation: $objectRepresentation,
            actionFlag: ActivityLog::ACTION_DELETE,
            message: $message,
        );
    }

    public function log(Model $subject, int $actionFlag, string $message): void
    {
        $this->write(
            modelClass: $subject::class,
            objectId: $subject->getKey(),
            objectRepresentation: $this->objectRepresentation($subject),
            actionFlag: $actionFlag,
            message: $message,
        );
    }

    private function write(
        string $modelClass,
        string|int|null $objectId,
        string $objectRepresentation,
        int $actionFlag,
        string $message,
    ): void {
        $actor = Auth::user();

        if (! $actor) {
            return;
        }

        ActivityLog::query()->create([
            'action_time' => now(),
            'object_id' => $objectId !== null ? (string) $objectId : null,
            'object_repr' => $objectRepresentation,
            'action_flag' => $actionFlag,
            'change_message' => $message,
            'user_id' => $actor->id,
            'content_type_id' => $this->resolveContentTypeId($modelClass),
        ]);
    }

    private function resolveContentTypeId(string $modelClass): ?int
    {
        $entityConfig = config("acl.entities.{$modelClass}");

        if (! is_array($entityConfig)) {
            return null;
        }

        $module = $entityConfig['module'] ?? null;
        $model = $entityConfig['model'] ?? null;

        if (! is_string($module) || ! is_string($model)) {
            return null;
        }

        return ContentType::query()
            ->where('app_label', $module)
            ->where('model', $model)
            ->value('id');
    }

    private function objectRepresentation(Model $subject): string
    {
        foreach (['name', 'username', 'codename', 'title', 'slug'] as $attribute) {
            $value = $subject->getAttribute($attribute);

            if (is_string($value) && $value !== '') {
                return $value;
            }
        }

        return class_basename($subject).' #'.$subject->getKey();
    }
}
