<?php

namespace App\Domain\Accounting\Journals\Services;

use App\Domain\Accounting\Journals\DTO\JournalData;
use App\Domain\Accounting\Journals\DTO\JournalItemData;
use App\Domain\Accounting\Journals\Repositories\JournalRepositoryInterface;
use App\Models\Account;
use App\Models\Journal;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class JournalService
{
    public function __construct(
        protected JournalRepositoryInterface $repository
    ) {
    }

    public function all(): Collection
    {
        return $this->repository->all();
    }

    public function create(array $data): JournalData
    {
        return DB::transaction(function () use ($data) {
            $items = collect($data['items'])->map(function ($item) {
                return new JournalItemData(
                    id: null,
                    journalId: null,
                    accountId: $item['account_id'],
                    debit: (float) ($item['debit'] ?? 0),
                    credit: (float) ($item['credit'] ?? 0),
                    description: $item['description'] ?? null
                );
            });

            // 1. Validate Double-Entry Integrity
            $totalDebit = $items->sum('debit');
            $totalCredit = $items->sum('credit');

            if (abs($totalDebit - $totalCredit) > 0.001) {
                throw new \Exception("Journal entries must be balanced. Total Debit ($totalDebit) must equal Total Credit ($totalCredit).");
            }

            if ($totalDebit <= 0) {
                throw new \Exception("Journal amount must be greater than zero.");
            }

            $dto = new JournalData(
                id: null,
                date: $data['date'],
                reference: $data['reference'] ?? null,
                description: $data['description'] ?? null,
                createdBy: auth()->id(),
                items: $items
            );

            $journal = $this->repository->create($dto);

            // 2. Update Account Balances
            foreach ($items as $item) {
                $this->updateAccountBalance($item->accountId, $item->debit, $item->credit);
            }

            return $journal;
        });
    }

    public function delete(Journal $journal): void
    {
        DB::transaction(function () use ($journal) {
            // Reverse account balances before deleting
            foreach ($journal->items as $item) {
                // To reverse: debit becomes credit reduction, credit becomes debit reduction
                $this->updateAccountBalance($item->account_id, -$item->debit, -$item->credit);
            }

            $this->repository->delete($journal);
        });
    }

    protected function updateAccountBalance(int $accountId, float $debit, float $credit): void
    {
        $account = Account::with('accountType')->findOrFail($accountId);
        $normalBalance = $account->accountType->normal_balance;

        // Balance calculation:
        // For Debit-normal accounts (Assets, Expenses): Increase with Debit, Decrease with Credit
        // For Credit-normal accounts (Liabilities, Equity, Revenue): Increase with Credit, Decrease with Debit
        
        $change = 0;
        if ($normalBalance === 'debit') {
            $change = $debit - $credit;
        } else {
            $change = $credit - $debit;
        }

        $account->increment('current_balance', $change);
        
        // Update parent balances recursively
        if ($account->parent_id) {
            $this->updateAccountBalance($account->parent_id, $debit, $credit);
        }
    }
}
