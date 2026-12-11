<?php

use App\Enums\UserStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
php artisan migrate	미실행된 모든 마이그레이션 실행
php artisan migrate:rollback	가장 최근에 실행된 마이그레이션 작업 취소
php artisan migrate:reset	모든 마이그레이션 취소
php artisan migrate:refresh	모든 마이그레이션을 취소하고 다시 실행 (데이터 삭제됨)
php artisan migrate:status	각 마이그레이션의 실행 여부 확인
php artisan migrate:fresh 강제 초기화

- add_컬럼명_to_테이블명_table
php artisan make:migration add_category_id_to_posts_table --table=posts 기존 테이블을 수정할 때
*/

/**
 * !!!!! 라라벨 표준 규칙 !!!!!
 * 테이블 이름	복수형 (Snake Case)	user_goals
 * 모델 클래스	단수형 (Pascal Case)	UserGoal
 * 기본키 (PK)	무조건 id	id
 * 외래키 (FK)	모델명(단수_snake) + _id	user_goal_id
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     * 변경 후에 관련 모델, 시더, 팩토리, 리소스도 변경 필수!!!
     */
    public function up(): void // up() 메소드: 실행 (Forward)
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            // $table->string('name');
            $table->string('username', 255)->unique(); // 아이디임
            // $table->string('email')->unique();
            // $table->timestamp('email_verified_at')->nullable();
            $table->string('password')->nullable(); // 소셜 로그인 시 비밀번호가 없을 수 있으므로 nullable
            $table->string('nickname');
            $table->string('phone')->nullable();
            $table->time('day_ends_at')->default('00:00:00'); // 사용자 하루 마감 시간 (기본값: 자정)
            $table->string('profile_url')->nullable(); // 프로필 이미지 경로
            $table->string('status', 30)->default(UserStatus::ACTIVE->value);
            $table->timestamp('withdrawal_at')->nullable();
            $table->rememberToken();
            $table->timestamps();

            $table->index(['status', 'withdrawal_at']);
        });

        Schema::create('social_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // users 테이블의 id를 참조
            $table->string('provider_name'); // 예: 'kakao'
            $table->string('provider_id', 255); // 소셜 로그인 제공자의 고유 ID
            $table->timestamps();

            $table->unique(['provider_name', 'provider_id']); // provider_name과 provider_id의 조합이 유일해야 함
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('username')->primary();
            // $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            // 라라벨 내부 시스템(세션 드라이버 등)은 코드가 복잡하게 얽혀 있어 user_id라는 컬럼명을 직접 참조하는 경우가 있습니다.
            $table->foreignId('user_id')->nullable()->index(); // users의 id 인덱스 번호임 
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void // down() 메소드: 되돌리기 (Reverse)
    {
        // 외래 키 체크 해제
        Schema::disableForeignKeyConstraints();

        Schema::dropIfExists('users');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('social_accounts');
    }
};
