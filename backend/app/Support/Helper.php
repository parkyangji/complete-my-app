<?php

namespace App\Support;

use App\Models\User;
use Carbon\CarbonImmutable;
use RuntimeException;

class Helper {
  public static function getNowDate() {
    return now()->toDateString();
  }

  public static function getUserDayEndsAt(int $user_id) {
    $user = User::find($user_id);
    if (!$user) {
      throw new RuntimeException("User not found with ID: $user_id");
    }
    return $user->day_ends_at;
  }

  public static function getDailyRecordScheduledDayEndsAt(int $user_id, string $record_date): string {
    $userDayEndsAt = self::getUserDayEndsAt($user_id) ?? '00:00:00';

    return CarbonImmutable::parse($record_date)
      ->addDay()
      ->setTimeFromTimeString($userDayEndsAt)
      ->toDateTimeString();
  }
}
