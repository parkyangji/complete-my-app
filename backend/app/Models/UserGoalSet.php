<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserGoalSet extends Model // 목표 설정 1회로 만들어진 목표 묶음
{
    protected $fillable = [
        'user_id'
    ];
    public function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }

    public function userGoals() : HasMany{
        return $this->hasMany(UserGoal::class);
    }

    public function dailyRecords() : HasMany {
        return $this->hasMany(DailyRecord::class);
    }
}
