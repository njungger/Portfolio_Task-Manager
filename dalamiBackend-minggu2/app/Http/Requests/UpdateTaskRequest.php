<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTaskRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    // protected function prepareForValidation(): void
    // {
    //     if ($this->has('status') && $this->input('status') === 'done') {
    //         $this->merge(['status' => 'completed']);
    //     }
    // }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'status' => ['nullable', 'string', 'in:pending,in_progress,completed'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul todo wajib diisi.',
            'title.max' => 'Judul todo maksimal 255 karakter.',
        ];
    }
}
