<?php

namespace App\Domain\Accounting\Journals\DTO;

use App\Models\JournalItem;

class JournalItemData
{
    public function __construct(
        public ?int $id,
        public ?int $journalId,
        public int $accountId,
        public float $debit,
        public float $credit,
        public ?string $description = null,
        public ?string $accountName = null,
        public ?string $accountCode = null,
    ) {
    }

    public static function fromModel(JournalItem $item): self
    {
        return new self(
            id: $item->id,
            journalId: $item->journal_id,
            accountId: $item->account_id,
            debit: (float) $item->debit,
            credit: (float) $item->credit,
            description: $item->description,
            accountName: $item->account?->name,
            accountCode: $item->account?->code,
        );
    }

    public function toPersistence(): array
    {
        return [
            'account_id' => $this->accountId,
            'debit' => $this->debit,
            'credit' => $this->credit,
            'description' => $this->description,
        ];
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'journal_id' => $this->journalId,
            'account_id' => $this->accountId,
            'account_name' => $this->accountName,
            'account_code' => $this->accountCode,
            'debit' => $this->debit,
            'credit' => $this->credit,
            'description' => $this->description,
        ];
    }
}
