import { useEffect } from "react";
import { get_daily_goals_api } from "../api/api";
import type { DailyGoalsSummaryResponse } from "../api/types";
import { useAPIRequest } from "./useAPIRequest";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

export function useHomeDailyGoals(isLoggedIn: boolean) {
  const hasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.hasLoadedDailyGoals);
  const setDailyGoalsSummary = useDailyRecordGoalsStore((state) => state.setDailyGoalsSummary);
  const setHasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.setHasLoadedDailyGoals);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  // FIXME : 2026.07.11 by yang 스케쥴러로 자정시 하루 기준으로 데이터 초기화 로직이 필요함.
  const { request: getDailyGoals } = useAPIRequest<DailyGoalsSummaryResponse, void>(get_daily_goals_api);

  useEffect(() => {
    if (!isLoggedIn || hasLoadedDailyGoals) return;

    const loadData = async () => {
      // FIXME : 2026.05.01 추후 radish로 캐싱된 데이터가 있다면 API 호출을 하지 않고 캐싱된 데이터를 사용하도록 변경
      const result = await getDailyGoals();
      console.log("useHomeDailyGoals - ", result);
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
