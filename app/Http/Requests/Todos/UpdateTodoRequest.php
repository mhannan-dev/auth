<?php

namespace App\Http\Requests\Todos;

use App\Domain\Todos\Support\TodoRules;
use App\Models\Todo;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTodoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        /** @var Todo $todo */
        $todo = $this->route('todo');

        return TodoRules::forUpdate($todo);
    }
}
