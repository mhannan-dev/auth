<?php

namespace App\Domain\Todos\Repositories;

use App\Domain\Todos\DTO\TodoData;
use App\Models\Todo;
use Illuminate\Support\Collection;

interface TodoRepositoryInterface
{
    /**
     * @return Collection<int, TodoData>
     */
    public function paginateForIndex(): Collection;

    public function create(TodoData $data): TodoData;

    public function update(Todo $todo, TodoData $data): TodoData;

    public function delete(Todo $todo): void;
}
