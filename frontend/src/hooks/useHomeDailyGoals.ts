import { useEffect, useState } from "react";
import { get_current_daily_goals_api } from "../api/api";
import type { DailyGoalsSummaryResponse } from "../api/types";
import { useAPIRequest } from "./useAPIRequest";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

export function useHomeDailyGoals(isLoggedIn: boolean) {
  const [loadFailed, setLoadFailed] = useState(false);
  const hasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.hasLoadedDailyGoals);
  const setHasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.setHasLoadedDailyGoals);
  const setDailyGoalsSummary = useDailyRecordGoalsStore((state) => state.setDailyGoalsSummary);

  const { request: getDailyGoals } = useAPIRequest<DailyGoalsSummaryResponse>(
    get_current_daily_goals_api, false, false
  );

  useEffect(() => {
    if (!isLoggedIn || hasLoadedDailyGoals || loadFailed) return;

    let cancelled = false;
    const loadData = async () => {
      try {
        const result = await getDailyGoals();
        if (cancelled) return;
        if (!result.success || !result.content) {
          setLoadFailed(true);
          return;
        }

        setDailyGoalsSummary(result.content);
        setHasLoadedDailyGoals(true);
      } catch {
        if (!cancelled) setLoadFailed(true);
      }
    };

    void loadData();
    return () => {
      cancelled = true;
    };
  }, [
    getDailyGoals,
    hasLoadedDailyGoals,
    isLoggedIn,
    loadFailed,
    setDailyGoalsSummary,
    setHasLoadedDailyGoals,
  ]);

  return {
    isLoading: isLoggedIn && !hasLoadedDailyGoals && !loadFailed,
    hasError: isLoggedIn && !hasLoadedDailyGoals && loadFailed,
    retry: () => setLoadFailed(false),
  };
}
