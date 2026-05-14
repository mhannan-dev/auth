<?php

namespace App\Domain\Todos\Repositories;

use App\Domain\Todos\DTO\TodoData;
use App\Models\Todo;
use Illuminate\Support\Collection;

class EloquentTodoRepository implements TodoRepositoryInterface
{
    /**
     * @return Collection<int, TodoData>
     */
    public function paginateForIndex(): Collection
    {
        return Todo::query()
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Todo $todo) => TodoData::fromModel($todo));
    }

    public function create(TodoData $data): TodoData
    {
        $todo = Todo::query()->create($data->toPersistence());

        return TodoData::fromModel($todo->refresh());
    }

    public function update(Todo $todo, TodoData $data): TodoData
    {
        $todo->fill($data->toPersistence());
        $todo->save();

        return TodoData::fromModel($todo->refresh());
    }

    public function delete(Todo $todo): void
    {
        $todo->delete();
    }
}
