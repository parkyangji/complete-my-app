<?php

namespace App\Models;

use App\Enums\GoalConditionType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserGoal extends Model
{ 
    use HasFactory; // 추가하면 php artisan make:factory UserGoalFactory 필요함. (UserGoalFactory를 이용해서 테스트용/더미용 user_goals 데이터를 쉽게 만들 수 있게 해줍니다.)

    protected $fillable = [ // factory 하려면 필드 정의
        'user_id',
        'user_goal_set_id',
        'condition_type',
        'goal_title',
        'is_active',
    ];

    protected $casts = [
        'user_goal_set_id' => 'int',
        'goal_title' => 'string',
        'condition_type' => GoalConditionType::class,
        'is_active' => 'boolean',
    ];

    /**
     * 이 목표를 소유한 사용자
     */
    public function user() : BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * 이 목표를 참조한 일별 목표 기록들
     */
    public function dailyRecordGoals() : HasMany
    {
        return $this->hasMany(DailyRecordGoal::class);
    }

    public function userGoalSet() : BelongsTo {
        return $this->belongsTo(UserGoalSet::class);
    }

}