<?php

namespace App\Domain\Accounting\Journals\Repositories;

use App\Domain\Accounting\Journals\DTO\JournalData;
use App\Models\Journal;
use Illuminate\Support\Collection;

interface JournalRepositoryInterface
{
    public function all(): Collection;

    public function findById(int $id): ?JournalData;

    public function create(JournalData $data): JournalData;

    public function delete(Journal $journal): void;
}
