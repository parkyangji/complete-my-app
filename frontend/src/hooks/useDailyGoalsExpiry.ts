import { useEffect } from "react";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

export function useDailyGoalsExpiry(isLoggedIn: boolean) {
  const scheduledDayEndsAt = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.scheduled_day_ends_at);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  useEffect(() => {
    if (!isLoggedIn || !scheduledDayEndsAt) return;

    // 하루 목표 마감 예정 일시가 현재 시각보다 이전이면 하루 목표를 초기화합니다.
    const resetIfExpired = () => {
      const scheduledEndTime = new Date(scheduledDayEndsAt).getTime();
      if (!Number.isFinite(scheduledEndTime)) return;

      if (scheduledEndTime <= Date.now()) {
        resetDailyGoals();
      }
    };

    resetIfExpired();

    const delay = new Date(scheduledDayEndsAt).getTime() - Date.now();
    // 타임스탬프 값
    console.log("useDailyGoalsExpiry - delay until scheduledDayEndsAt:", delay, "ms");
    if (!Number.isFinite(delay) || delay <= 0) return;

    const timerId = window.setTimeout(resetIfExpired, delay);

    return () => window.clearTimeout(timerId);
  }, [isLoggedIn, resetDailyGoals, scheduledDayEndsAt]);
}
