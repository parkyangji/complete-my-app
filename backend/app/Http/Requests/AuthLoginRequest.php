<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// php artisan make:request 파일명
// FormRequest은 요청 검증 <> DTO는 데이터 전달
class AuthLoginRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool  // Request를 보낸 사용자가 이 작업을 할 권한이 있는지 (false면 권한 있는 사람만 허용)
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
            // 'email' => 'required|string|email',
            'username' => 'required|string',
            'password'  => 'required|string'
        ];
    }
}
