import { useEffect } from "react";
import { get_current_daily_goals_api } from "../api/api";
import type { DailyGoalsSummaryResponse } from "../api/types";
import { useAPIRequest } from "./useAPIRequest";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

export function useHomeDailyGoals(isLoggedIn: boolean) {
  const hasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.hasLoadedDailyGoals);
  const setHasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.setHasLoadedDailyGoals);
  const setDailyGoalsSummary = useDailyRecordGoalsStore((state) => state.setDailyGoalsSummary);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  const { request: getDailyGoals } = useAPIRequest<DailyGoalsSummaryResponse>(get_current_daily_goals_api);

  useEffect(() => {
    if (!isLoggedIn || hasLoadedDailyGoals) return;

    const loadData = async () => {
      const result = await getDailyGoals();
      if (!result.content) {
        resetDailyGoals();
        setHasLoadedDailyGoals(true);
        return;
      }

      setDailyGoalsSummary(result.content);
      setHasLoadedDailyGoals(true); // API 호출 후 하루 목표 데이터를 정상적으로 가져왔으므로 hasLoadedDailyGoals를 true로 설정하여 API 호출 중복을 방지하도록 함.
    };

    loadData();
  }, [
    getDailyGoals,
    hasLoadedDailyGoals,
    isLoggedIn,
    resetDailyGoals,
    setDailyGoalsSummary,
    setHasLoadedDailyGoals,
  ]);
}
