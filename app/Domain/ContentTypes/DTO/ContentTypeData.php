<?php

namespace App\Domain\ContentTypes\DTO;

use App\Models\ContentType;

final readonly class ContentTypeData
{
    public function __construct(
        public int $id,
        public string $appLabel,
        public string $model,
    ) {
    }

    public static function fromModel(ContentType $contentType): self
    {
        return new self($contentType->id, $contentType->app_label, $contentType->model);
    }
}
