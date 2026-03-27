<?php

namespace App\Models;

use App\Enums\GoalConditionType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserGoals extends Model
{
    protected $fillable = [
        'user_id',
        'condition_type',
        'goal_title',
        'is_active',
    ];

    protected $casts = [
        'condition_type' => GoalConditionType::class,
        'is_active' => 'boolean',
    ];

    /**
     * 이 목표를 소유한 사용자
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * 이 목표를 참조한 일별 목표 기록들
     */
    public function dailyRecordGoals(): HasMany
    {
        return $this->hasMany(DailyRecordGoal::class);
    }
}