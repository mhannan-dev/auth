<?php

namespace App\Http\Resources\Inertia\Todos;

use App\Domain\Todos\DTO\TodoData;
use App\Models\Todo;
use Illuminate\Support\Collection;

class TodoResource
{
    /**
     * @param  Collection<int, TodoData>  $todos
     * @return array<int, array{id: int|null, name: string, slug: string|null, date: string|null, created_at: string|null, updated_at: string|null}>
     */
    public static function collection(Collection $todos): array
    {
        return $todos->map(fn (TodoData $todo) => $todo->toArray())->all();
    }

    /**
     * @return array{id: int|null, name: string, slug: string|null, date: string|null, created_at: string|null, updated_at: string|null}
     */
    public static function make(Todo|TodoData $todo): array
    {
        if ($todo instanceof Todo) {
            return TodoData::fromModel($todo)->toArray();
        }

        return $todo->toArray();
    }
}
