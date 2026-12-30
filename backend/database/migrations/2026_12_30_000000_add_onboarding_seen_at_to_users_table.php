<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * 신규 계정의 가이드 확인 시각을 관리하고 기존 계정은 자동 안내에서 제외한다.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('onboarding_seen_at')->nullable();
        });

        // 기존 회원의 값은 실제 열람 시각이 아니라 자동 안내 제외를 위한 도입 시각이다.
        DB::table('users')->update(['onboarding_seen_at' => now()]);
    }

    /**
     * 가이드 확인 시각 컬럼을 제거한다.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('onboarding_seen_at');
        });
    }
};
