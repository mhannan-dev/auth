<?php

namespace App\Http\Resources\Inertia\Accounting;

use App\Domain\Accounting\Journals\DTO\JournalData;
use App\Models\Journal;
use Illuminate\Support\Collection;

class JournalResource
{
    /**
     * @param Collection<JournalData> $journals
     * @return array
     */
    public static function collection(Collection $journals): array
    {
        return $journals->map(fn (JournalData $journal) => $journal->toArray())->all();
    }

    public static function make(Journal|JournalData $journal): array
    {
        if ($journal instanceof Journal) {
            return JournalData::fromModel($journal)->toArray();
        }

        return $journal->toArray();
    }
}
