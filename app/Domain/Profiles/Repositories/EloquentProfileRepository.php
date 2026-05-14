<?php

namespace App\Domain\Profiles\Repositories;

use App\Models\User;

class EloquentProfileRepository implements ProfileRepositoryInterface
{
    public function update(User $user, array $attributes): User
    {
        $user->update($attributes);

        return $user->refresh();
    }
}
