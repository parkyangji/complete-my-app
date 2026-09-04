<?php

namespace App\Http\Requests;

use App\Enums\GoalConditionType;
use Illuminate\Foundation\Http\FormRequest;

class GoalSetupRequest extends FormRequest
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
        $rules = [];

        foreach (GoalConditionType::cases() as $type) {
            $key = $type->value;
            // 배열인지
            $rules[$key] = ['required', 'array', 'min:1'];
            // 각 요소에 id 있는지 확인
            $rules["$key.*.id"] = ['required', 'string', 'max:50'];
            // 각 요소에 content 있는지 확인
            $rules["$key.*.content"] = ['required', 'string', 'max:100'];
        }

        return $rules;
    }

    // 반드시 array로 넘겨 에러 메세지를 단일화 시킬 순 없다.
    // public function messages(): array
    // {
    //     // 모든 필드(*)의 모든 규칙에 대해 하나의 메시지 출력
    //     return [
    //         '*.required' => '목표 값이 없거나 형식이 잘못되었습니다.',
    //         '*.array'    => '목표 값이 없거나 형식이 잘못되었습니다.',
    //         '*.max'      => '글자 수가 초과되었습니다.',
    //     ];
    // }

}
