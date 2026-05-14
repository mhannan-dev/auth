<?php

namespace App\Domain\Todos\Support;

use App\Models\Todo;
use Illuminate\Support\Str;

class TodoSlugGenerator
{
    public function generate(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name);
        $slug = $base !== '' ? $base : 'todo';
        $suffix = 1;

        while ($this->exists($slug, $ignoreId)) {
            $slug = "{$base}-{$suffix}";
            $suffix++;
        }

        return $slug;
    }

    private function exists(string $slug, ?int $ignoreId): bool
    {
        return Todo::query()
            ->when($ignoreId !== null, fn ($query) => $query->whereKeyNot($ignoreId))
            ->where('slug', $slug)
            ->exists();
    }
}
