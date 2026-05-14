<?php

namespace App\Domain\Users\Repositories;

use App\Models\Permission;
use App\Models\User;
use Illuminate\Support\Collection;

interface UserRepositoryInterface
{
    /**
     * @return Collection<int, User>
     */
    public function paginateForIndex(): Collection;

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): User;

    public function loadWithAccessRelations(User $user): User;

    /**
     * @return Collection<int, array{id: int, name: string}>
     */
    public function availableGroups(): Collection;

    /**
     * @return Collection<int, Permission>
     */
    public function availablePermissions(): Collection;

    public function clearAccess(User $user): void;

    public function deleteActivityLogsForActor(User $user): void;

    public function delete(User $user): void;
}
