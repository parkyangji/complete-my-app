<?php

use App\Http\Controllers\AuthController;
use App\Http\Resources\ApiResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/test-cors', function (Request $request) {
    // 성공 응답
    // return response()->json([
    //     'message' => 'CORS 테스트 성공! Laravel API에서 응답을 받았습니다.',
    //     'server_time' => now()->toDateTimeString(),
    // ]);
    return ApiResource::ok(null, 'CORS 테스트 성공! Laravel API에서 응답을 받았습니다.');
});

// 🔒 공개 라우트
Route::post('/register', [AuthController::class, 'register']); 
Route::post('/login', [AuthController::class, 'login']); 

// 🛡️ 보호된 라우트: 'auth:sanctum' 미들웨어는 세션 인증을 자동으로 처리합니다.
Route::middleware('auth:sanctum')->group(function () {
    // Route::get('/user', function (Request $request) {
    //     return $request->user();
    // });
    Route::post('/logout', [AuthController::class, 'logout']);
});