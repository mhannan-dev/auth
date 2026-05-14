<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AccountType extends Model
{
    use HasFactory;

    protected $fillable = [
        'parent_id',
        'name',
        'code',
        'description',
        'normal_balance',
        'is_active',
        'is_default',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_default' => 'boolean',
    ];

    public function parent()
    {
        return $this->belongsTo(AccountType::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(AccountType::class, 'parent_id');
    }
}
