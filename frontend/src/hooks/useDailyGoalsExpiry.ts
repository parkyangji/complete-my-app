import { useEffect } from "react";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

export function useDailyGoalsExpiry(isLoggedIn: boolean) {
  const currentDayEndsAt = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.current_day_ends_at);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  useEffect(() => {
    if (!isLoggedIn || !currentDayEndsAt) return;

    // 초기화 후 useHomeDailyGoals가 서버의 새 하루를 다시 조회한다.
    const resetIfExpired = () => {
      const scheduledEndTime = new Date(currentDayEndsAt).getTime();
      if (!Number.isFinite(scheduledEndTime)) return;

      if (scheduledEndTime <= Date.now()) {
        resetDailyGoals();
      }
    };

    resetIfExpired();

    const delay = new Date(currentDayEndsAt).getTime() - Date.now();
    // 타임스탬프 값
    console.log("useDailyGoalsExpiry - delay until currentDayEndsAt:", delay, "ms");
    if (!Number.isFinite(delay) || delay <= 0) return;

    const timerId = window.setTimeout(resetIfExpired, delay);
    window.addEventListener('focus', resetIfExpired);
    document.addEventListener('visibilitychange', resetIfExpired);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('focus', resetIfExpired);
      document.removeEventListener('visibilitychange', resetIfExpired);
    };
  }, [isLoggedIn, resetDailyGoals, currentDayEndsAt]);
}
