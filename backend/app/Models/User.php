<?php

namespace App\Models;

use App\Enums\UserStatus;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // <--- 1. 이 라인을 추가

/**
 * 라라벨 규칙
 * 모델 이름: DailyRecord (단수형, 파스칼 케이스) , 테이블 이름: daily_records (복수형, 스네이크 케이스)
 * 모델 이름이 DailyRecord라면 -> 테이블 이름은 daily_records로 인식하게 된다.
 */
class User extends Authenticatable
{
    protected $attributes = ['status' => 'active', 'withdrawal_at' => null, 'onboarding_seen_at' => null];

    public function isActive(): bool
    {
        return $this->status === UserStatus::ACTIVE;
    }

    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens; // <--- 2. 여기에 HasApiTokens 추가

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [ // 보안 중시 / API 서버 
        // 'name',
        // 'email',
        'username',
        'password',
        'nickname',
        'phone',
        'day_ends_at',
        'profile_url',
        'status',
        'withdrawal_at',
    ];

    // protected $guarded = ['id']; // 빠른 개발 / 내부 관리자

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            // 'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'status' => UserStatus::class,
            'withdrawal_at' => 'datetime',
            'onboarding_seen_at' => 'datetime',
        ];
    }

    /**
     * 사용자가 미리 설정한 목표들
     */
    public function userGoals(): HasMany // User 한 명은 여러 UserGoal 가진다.
    {
        return $this->hasMany(UserGoal::class);
    }

    /**
     * 사용자의 일별 기록들
     */
    public function dailyRecords(): HasMany
    {
        return $this->hasMany(DailyRecord::class);
    }

    public function userGoalSets() : HasMany {
        return $this->hasMany(UserGoalSet::class);
    }
}

