<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array{username: string, password: string, remember?: bool}
     */
    public function credentials(): array
    {
        /** @var array{username: string, password: string, remember?: bool} $validated */
        $validated = $this->validated();

        return $validated;
    }
}
