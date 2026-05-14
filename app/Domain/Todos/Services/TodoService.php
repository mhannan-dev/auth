<?php

namespace App\Domain\Todos\Services;

use App\Domain\Todos\DTO\TodoData;
use App\Domain\Todos\Repositories\TodoRepository;
use App\Domain\Todos\Support\TodoSlugGenerator;
use App\Models\Todo;
use App\Support\Cache\TableCache;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;

class TodoService
{
    public function __construct(
        private readonly TodoRepository $repository,
        private readonly TodoSlugGenerator $slugGenerator,
    ) {
    }

    /**
     * @return Collection<int, TodoData>
     */
    public function index(): Collection
    {
        $todos = TableCache::remember(
            tags: ['todos'],
            key: 'todos:index',
            seconds: 300,
            callback: fn () => $this->repository->paginateForIndex()->all(),
        );

        return collect($todos)->map(function (mixed $todo): TodoData {
            if ($todo instanceof TodoData) {
                return $todo;
            }
            /** @var array{id: int|null, name: string, slug: string|null, date: string|null, created_at: string|null, updated_at: string|null} $todo */
            return new TodoData(
                id: $todo['id'],
                name: $todo['name'],
                slug: $todo['slug'],
                date: $todo['date'],
                createdAt: $todo['created_at'],
                updatedAt: $todo['updated_at'],
            );
        });
    }

    /**
     * @param  array{name: string, slug: string|null, date: string|null}  $payload
     */
    public function store(array $payload): TodoData
    {
        $data = new TodoData(
            id: null,
            name: $payload['name'],
            slug: $payload['slug'] ?: $this->slugGenerator->generate($payload['name']),
            date: $payload['date'],
            createdAt: null,
            updatedAt: null,
        );

        $todo = $this->repository->create($data);

        TableCache::flush(['todos']);

        Log::channel('structured')->info('todo.created', $todo->toArray());

        return $todo;
    }

    /**
     * @param  array{name: string, slug: string|null, date: string|null}  $payload
     */
    public function update(Todo $model, array $payload): TodoData
    {
        $data = new TodoData(
            id: $model->id,
            name: $payload['name'],
            slug: $payload['slug'] ?: $this->slugGenerator->generate($payload['name'], $model->id),
            date: $payload['date'],
            createdAt: $model->created_at?->toAtomString(),
            updatedAt: $model->updated_at?->toAtomString(),
        );

        $todo = $this->repository->update($model, $data);

        TableCache::flush(['todos']);

        Log::channel('structured')->info('todo.updated', $todo->toArray());

        return $todo;
    }

    public function delete(Todo $todo): void
    {
        $snapshot = TodoData::fromModel($todo)->toArray();

        $this->repository->delete($todo);

        TableCache::flush(['todos']);

        Log::channel('structured')->info('todo.deleted', $snapshot);
    }
}
