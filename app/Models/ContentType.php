<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ContentType extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'app_label',
        'model',
    ];

    public function permissions(): HasMany
    {
        return $this->hasMany(Permission::class);
    }
}
