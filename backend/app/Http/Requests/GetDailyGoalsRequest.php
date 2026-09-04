<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GetDailyGoalsRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'record_date' => ['required', 'date_format:Y-m-d'],
            'include_streak' => ['boolean'], 
        ];
    }

    public function record_date(): string
    {
        return $this->input('record_date');
    }

    public function include_streak(): bool
    {
        return $this->boolean('include_streak');
    }
}
