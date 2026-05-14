<?php

namespace App\Domain\Accounting\Journals\Repositories;

use App\Domain\Accounting\Journals\DTO\JournalData;
use App\Models\Journal;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class EloquentJournalRepository implements JournalRepositoryInterface
{
    public function all(): Collection
    {
        return Journal::query()
            ->with(['items.account', 'creator'])
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->get()
            ->map(fn ($journal) => JournalData::fromModel($journal));
    }

    public function findById(int $id): ?JournalData
    {
        $journal = Journal::query()->with(['items.account', 'creator'])->find($id);
        return $journal ? JournalData::fromModel($journal) : null;
    }

    public function create(JournalData $data): JournalData
    {
        return DB::transaction(function () use ($data) {
            $journal = Journal::create($data->toPersistence());

            foreach ($data->items as $item) {
                $journal->items()->create($item->toPersistence());
            }

            return JournalData::fromModel($journal->fresh(['items.account', 'creator']));
        });
    }

    public function delete(Journal $journal): void
    {
        DB::transaction(function () use ($journal) {
            $journal->items()->delete();
            $journal->delete();
        });
    }
}
