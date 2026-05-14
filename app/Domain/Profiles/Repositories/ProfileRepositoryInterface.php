<?php

namespace App\Domain\Profiles\Repositories;

use App\Models\User;

interface ProfileRepositoryInterface
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(User $user, array $attributes): User;
}
