<?php

namespace App\Models;

use App\Enums\GoalConditionType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyRecordGoal extends Model
{
    protected $fillable = [
        'daily_record_id',
        'user_goal_id',
        'is_condition_goal',
        'goal_title_snapshot',
        'condition_type_snapshot',
    ];

    protected $casts = [
        'is_condition_goal' => 'boolean',
        'condition_type_snapshot' => GoalConditionType::class,
    ];

    /**
     * 이 목표 기록이 속한 하루 기록
     */
    public function dailyRecord(): BelongsTo
    {
        return $this->belongsTo(DailyRecord::class);
    }

    /**
     * 원본 목표
     */
    public function userGoal(): BelongsTo
    {
        return $this->belongsTo(UserGoals::class);
    }
}