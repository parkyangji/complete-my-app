<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // ❗ 서비스 "등록" (아직 실행 X)
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // ❗ 앱 부팅 후 실행
    }
}
