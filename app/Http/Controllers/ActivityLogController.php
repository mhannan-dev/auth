<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AuthorizesAclAccess;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    use AuthorizesAclAccess;

    public function index(Request $request): Response
    {
        $this->ensurePermission($request, 'view_activity_logs');

        return Inertia::render('ActivityLogs/Index', [
            'activityLogs' => ActivityLog::query()
                ->with(['user:id,username,first_name,last_name', 'contentType:id,app_label,model'])
                ->orderByDesc('action_time')
                ->limit(250)
                ->get()
                ->map(fn (ActivityLog $activityLog) => [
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
                ]),
        ]);
    }
}
