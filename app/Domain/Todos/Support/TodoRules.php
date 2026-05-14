<?php

namespace App\Domain\Todos\Support;

use App\Models\Todo;
use Illuminate\Validation\Rule;

class TodoRules
{
    /**
     * @return array<string, array<int, \Illuminate\Contracts\Validation\ValidationRule|string>>
     */
    public static function forStore(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('todos', 'name')],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('todos', 'slug')],
            'date' => ['nullable', 'date'],
        ];
    }

    /**
     * @return array<string, array<int, \Illuminate\Contracts\Validation\ValidationRule|string>>
     */
    public static function forUpdate(Todo $todo): array
    {
        return [
            'name' => ['required', 'string', 'max:255', Rule::unique('todos', 'name')->ignore($todo->id)],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('todos', 'slug')->ignore($todo->id)],
            'date' => ['nullable', 'date'],
        ];
    }
}
