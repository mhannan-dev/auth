<?php

namespace Acl\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class User extends Model
{
    protected $table = 'users';
    public $timestamps = false;

    protected $primaryKey = 'id';
    public $incrementing = false;
    protected $keyType = 'int';

    protected $fillable = [
        'id',
        'password',
        'last_login',
        'is_superuser',
        'username',
        'first_name',
        'last_name',
        'email',
        'is_staff',
        'is_active',
        'date_joined',
    ];

    protected $casts = [
        'is_superuser' => 'boolean',
        'is_staff' => 'boolean',
        'is_active' => 'boolean',
        'last_login' => 'datetime',
        'date_joined' => 'datetime',
    ];

    protected $hidden = [
        'password',
    ];

    public function groups(): BelongsToMany
    {
        return $this->belongsToMany(Group::class, 'auth_user_groups', 'user_id', 'group_id');
    }

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'auth_user_user_permissions', 'user_id', 'permission_id');
    }

    public function allPermissions(): array
    {
        $perms = $this->permissions->pluck('codename')->toArray();
        foreach ($this->groups as $group) {
            $perms = array_merge($perms, $group->permissions->pluck('codename')->toArray());
        }
        return array_unique($perms);
    }

    public function hasPermission(string $codename): bool
    {
        return in_array($codename, $this->allPermissions(), true);
    }

    public function hasAnyPermission(array $codenames): bool
    {
        foreach ($codenames as $codename) {
            if ($this->hasPermission($codename)) {
                return true;
            }
        }
        return false;
    }

    public function hasAllPermissions(array $codenames): bool
    {
        foreach ($codenames as $codename) {
            if (!$this->hasPermission($codename)) {
                return false;
            }
        }
        return true;
    }

    public function isSuperuser(): bool
    {
        return (bool) $this->is_superuser;
    }

    public function isStaff(): bool
    {
        return (bool) $this->is_staff;
    }
}
