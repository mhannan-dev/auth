<?php

namespace App\Domain\Todos\DTO;

use App\Models\Todo;

final readonly class TodoData
{
    public function __construct(
        public ?int $id,
        public string $name,
        public ?string $slug,
        public ?string $date,
        public ?string $createdAt,
        public ?string $updatedAt,
    ) {
    }

    public static function fromModel(Todo $todo): self
    {
        return new self(
            id: $todo->id,
            name: $todo->name,
            slug: $todo->slug,
            date: $todo->date?->toAtomString(),
            createdAt: $todo->created_at?->toAtomString(),
            updatedAt: $todo->updated_at?->toAtomString(),
        );
    }

    /**
     * @return array{name: string, slug: string|null, date: string|null}
     */
    public function toPersistence(): array
    {
        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'date' => $this->date,
        ];
    }

    /**
     * @return array{id: int|null, name: string, slug: string|null, date: string|null, created_at: string|null, updated_at: string|null}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'date' => $this->date,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }
}
