<?php

namespace Acl\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Permission extends Model
{
    protected $table = 'auth_permission';
    public $timestamps = false;

    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'int';

    protected $fillable = [
        'id',
        'name',
        'content_type_id',
        'codename',
    ];

    public function content_type(): BelongsTo
    {
        return $this->belongsTo(ContentType::class, 'content_type_id');
    }

    public function groups()
    {
        return $this->belongsToMany(Group::class, 'auth_group_permissions', 'permission_id', 'group_id');
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'auth_user_user_permissions', 'permission_id', 'user_id');
    }
}
