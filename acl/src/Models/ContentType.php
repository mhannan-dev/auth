<?php

namespace Acl\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ContentType extends Model
{
    protected $table = 'content_types';
    public $timestamps = false;

    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'int';

    protected $fillable = [
        'id',
        'app_label',
        'model',
    ];

    public function permissions(): HasMany
    {
        return $this->hasMany(Permission::class, 'content_type_id');
    }
}
