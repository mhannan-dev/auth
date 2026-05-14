<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'username',
        'first_name',
        'last_name',
        'email',
        'avatar_path',
        'password',
        'is_active',
        'is_staff',
        'is_superuser',
        'last_login',
        'date_joined',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $appends = [
        'name',
        'avatar_url',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'last_login' => 'datetime',
            'date_joined' => 'datetime',
            'is_active' => 'boolean',
            'is_staff' => 'boolean',
            'is_superuser' => 'boolean',
        ];
    }

    protected function name(): Attribute
    {
        return Attribute::make(
            get: fn () => trim("{$this->first_name} {$this->last_name}") ?: $this->username,
        );
    }

    protected function avatarUrl(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->avatar_path,
        );
    }

    public function groups(): BelongsToMany
    {
        return $this->belongsToMany(Group::class, 'user_groups');
    }

    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'user_permissions');
    }

    public function allPermissions(): Collection
    {
        $this->loadMissing(['permissions:id,codename', 'groups.permissions:id,codename']);

        return $this->permissions
            ->concat($this->groups->flatMap->permissions)
            ->unique('codename')
            ->values();
    }

    public function hasPermission(string $codename): bool
    {
        if ($this->is_superuser) {
            return true;
        }

        return $this->allPermissions()->contains('codename', $codename);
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
            if (! $this->hasPermission($codename)) {
                return false;
            }
        }

        return true;
    }
}
