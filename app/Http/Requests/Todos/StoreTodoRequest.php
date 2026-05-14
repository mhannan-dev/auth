<?php

namespace App\Http\Requests\Todos;

use App\Domain\Todos\Support\TodoRules;
use Illuminate\Foundation\Http\FormRequest;

class StoreTodoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return TodoRules::forStore();
    }
}
