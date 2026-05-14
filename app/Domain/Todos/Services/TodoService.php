<?php

namespace App\Domain\Todos\Services;

use App\Domain\Todos\DTO\TodoData;
use App\Domain\Todos\Repositories\TodoRepositoryInterface;
use App\Domain\Todos\Support\TodoSlugGenerator;
use App\Models\ActivityLog;
use App\Models\Todo;
use App\Services\ActivityLogService;
use App\Support\Cache\TableCache;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;

class TodoService
{
    public function __construct(
        private readonly TodoRepositoryInterface $repository,
        private readonly TodoSlugGenerator $slugGenerator,
        private readonly ActivityLogService $activityLogService,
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
            callback: fn () => $this->repository
                ->paginateForIndex()
                ->map(fn (TodoData $todo) => $todo->toArray())
                ->all(),
        );

        return collect($todos)->map(function (mixed $todo): TodoData {
            if ($todo instanceof TodoData) {
                return $todo;
            }

            $todo = $this->normalizeCachedTodo($todo);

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
        $persistedTodo = Todo::query()->find($todo->id);

        if ($persistedTodo) {
            $this->activityLogService->logCreated($persistedTodo, "Created todo {$todo->name}.");
        }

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
        $this->activityLogService->logUpdated($model->refresh(), "Updated todo {$todo->name}.");

        return $todo;
    }

    public function delete(Todo $todo): void
    {
        $snapshot = TodoData::fromModel($todo)->toArray();

        $this->repository->delete($todo);

        TableCache::flush(['todos']);

        Log::channel('structured')->info('todo.deleted', $snapshot);
        $this->activityLogService->logDeleted(
            Todo::class,
            $snapshot['id'] ?? null,
            (string) ($snapshot['name'] ?? 'Todo'),
            'Deleted todo '.($snapshot['name'] ?? 'record').'.',
        );
    }

    /**
     * @param  Collection<int, Todo>  $todos
     */
    public function deleteMany(Collection $todos): void
    {
        $snapshots = $todos
            ->map(fn (Todo $todo) => TodoData::fromModel($todo)->toArray())
            ->values();

        $todos->each(fn (Todo $todo) => $this->repository->delete($todo));

        TableCache::flush(['todos']);

        $snapshots->each(fn (array $snapshot) => Log::channel('structured')->info('todo.deleted', $snapshot));
        $snapshots->each(function (array $snapshot): void {
            $this->activityLogService->logDeleted(
                Todo::class,
                $snapshot['id'] ?? null,
                (string) ($snapshot['name'] ?? 'Todo'),
                'Deleted todo '.($snapshot['name'] ?? 'record').'.',
            );
        });
    }

    /**
     * @return array{id: int|null, name: string, slug: string|null, date: string|null, created_at: string|null, updated_at: string|null}
     */
    private function normalizeCachedTodo(mixed $todo): array
    {
        if (is_array($todo)) {
            return [
                'id' => $todo['id'] ?? null,
                'name' => (string) ($todo['name'] ?? ''),
                'slug' => $todo['slug'] ?? null,
                'date' => $todo['date'] ?? null,
                'created_at' => $todo['created_at'] ?? ($todo['createdAt'] ?? null),
                'updated_at' => $todo['updated_at'] ?? ($todo['updatedAt'] ?? null),
            ];
        }

        if (is_object($todo)) {
            /** @var array<string, mixed> $properties */
            $properties = get_object_vars($todo);

            return [
                'id' => $this->readLegacyProperty($properties, ['id']),
                'name' => (string) ($this->readLegacyProperty($properties, ['name']) ?? ''),
                'slug' => $this->readLegacyProperty($properties, ['slug']),
                'date' => $this->readLegacyProperty($properties, ['date']),
                'created_at' => $this->readLegacyProperty($properties, ['created_at', 'createdAt']),
                'updated_at' => $this->readLegacyProperty($properties, ['updated_at', 'updatedAt']),
            ];
        }

        return [
            'id' => null,
            'name' => '',
            'slug' => null,
            'date' => null,
            'created_at' => null,
            'updated_at' => null,
        ];
    }

    /**
     * @param  array<string, mixed>  $properties
     * @param  array<int, string>  $keys
     */
    private function readLegacyProperty(array $properties, array $keys): mixed
    {
        foreach ($keys as $key) {
            if (array_key_exists($key, $properties)) {
                return $properties[$key];
            }
        }

        foreach ($properties as $property => $value) {
            foreach ($keys as $key) {
                if ($property === $key || str_ends_with($property, $key)) {
                    return $value;
                }
            }
        }

        return null;
    }
}
