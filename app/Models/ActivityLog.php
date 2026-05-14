<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    public const ACTION_CREATE = 1;
    public const ACTION_UPDATE = 2;
    public const ACTION_DELETE = 3;

    public $timestamps = false;

    protected $fillable = [
        'action_time',
        'object_id',
        'object_repr',
        'action_flag',
        'change_message',
        'user_id',
        'content_type_id',
    ];

    protected function casts(): array
    {
        return [
            'action_time' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function contentType(): BelongsTo
    {
        return $this->belongsTo(ContentType::class);
    }
}
