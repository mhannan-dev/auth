<?php

namespace App\Domain\ContentTypes\Repositories;

use App\Models\ContentType;
use Illuminate\Support\Collection;

interface ContentTypeRepositoryInterface
{
    /**
     * @return Collection<int, ContentType>
     */
    public function paginateForIndex(): Collection;
}
