<?php

namespace App\Domain\ContentTypes\Repositories;

use App\Models\ContentType;
use Illuminate\Support\Collection;

class EloquentContentTypeRepository implements ContentTypeRepositoryInterface
{
    public function paginateForIndex(): Collection
    {
        return ContentType::query()
            ->with(['permissions:id,name,codename,content_type_id'])
            ->withCount('permissions')
            ->orderBy('app_label')
            ->orderBy('model')
            ->get();
    }
}
