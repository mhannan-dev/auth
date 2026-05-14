<?php

namespace App\Domain\Accounting\Journals\DTO;

use App\Models\Journal;
use Illuminate\Support\Collection;

class JournalData
{
    public function __construct(
        public ?int $id,
        public string $date,
        public ?string $reference,
        public ?string $description,
        public ?int $createdBy,
        /** @var Collection<JournalItemData> */
        public Collection $items,
        public ?string $createdAt = null,
        public ?string $updatedAt = null,
        public ?string $deletedAt = null,
        public ?string $creatorName = null,
    ) {
    }

    public static function fromModel(Journal $journal): self
    {
        return new self(
            id: $journal->id,
            date: $journal->date->format('Y-m-d'),
            reference: $journal->reference,
            description: $journal->description,
            createdBy: $journal->created_by,
            items: $journal->items->map(fn ($item) => JournalItemData::fromModel($item)),
            createdAt: $journal->created_at?->toAtomString(),
            updatedAt: $journal->updated_at?->toAtomString(),
            deletedAt: $journal->deleted_at?->toAtomString(),
            creatorName: $journal->creator?->name,
        );
    }

    public function toPersistence(): array
    {
        return [
            'date' => $this->date,
            'reference' => $this->reference,
            'description' => $this->description,
            'created_by' => $this->createdBy,
        ];
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'date' => $this->date,
            'reference' => $this->reference,
            'description' => $this->description,
            'created_by' => $this->createdBy,
            'creator_name' => $this->creatorName,
            'items' => $this->items->map(fn ($item) => $item->toArray()),
            'total_debit' => $this->items->sum('debit'),
            'total_credit' => $this->items->sum('credit'),
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }
}
