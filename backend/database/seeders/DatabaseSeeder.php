<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     * database/seeders/DatabaseSeeder.php 파일은 모든 시딩의 시작점입니다. 작성한 시더를 이곳에 호출해야 합니다.
     * 
     * 완전 초기화 + 시드 실행	php artisan migrate:fresh --seed
     * 기존 데이터 유지 + 시드만 추가	php artisan db:seed
     */
    public function run(): void
    {
        // User::factory(10)->create();
        User::factory()->create([
            // 'name' => 'test',
            // 'email' => 'test@example.com',
            'nickname' => 'test',
            'phone' => '01000000000',
            'username' => 'test',
            'password' => '1234'
        ]);
    }
}
