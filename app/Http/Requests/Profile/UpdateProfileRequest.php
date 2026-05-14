<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;
class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
        ];
    }

    /**
     * @return array{first_name: string, last_name: string, email: string}
     */
    public function profileData(): array
    {
        /** @var array{first_name: string, last_name: string, email: string} $validated */
        $validated = $this->validated();

        return $validated;
    }
}
