<?php

namespace Acl\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AdminLog extends Model
{
    protected $table = 'admin_logs';
    public $timestamps = false;

    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'int';

    protected $fillable = [
        'id',
        'action_time',
        'object_id',
        'object_repr',
        'action_flag',
        'change_message',
        'user_id',
        'content_type_id',
    ];

    protected $casts = [
        'action_time' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function content_type(): BelongsTo
    {
        return $this->belongsTo(ContentType::class, 'content_type_id');
    }
}
