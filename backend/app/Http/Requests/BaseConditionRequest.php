<?php

namespace App\Http\Requests;

use App\Enums\GoalConditionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BaseConditionRequest extends FormRequest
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
            'condition_type' => ['required', Rule::enum(GoalConditionType::class)]
        ];
    }

    /**
     * Request → string 값 → PHP enum 타입 불일치 문제
     * FormRequest에서 바로 enum 변환 -> 메서드를 호출한다
     * @return GoalConditionType
     */
    public function condition_type(): GoalConditionType
    {
        return GoalConditionType::from($this->input('condition_type'));
    }
}
