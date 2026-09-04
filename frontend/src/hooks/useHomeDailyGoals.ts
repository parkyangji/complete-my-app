import { useEffect } from "react";
import { get_daily_goals_api } from "../api/api";
import type { DailyGoalsRequest, DailyGoalsSummaryResponse } from "../api/types";
import { useAPIRequest } from "./useAPIRequest";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";
import { toLocalDateKey } from "../utils/utils";

export function useHomeDailyGoals(isLoggedIn: boolean) {
  const hasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.hasLoadedDailyGoals);
  const setHasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.setHasLoadedDailyGoals);
  const setDailyGoalsSummary = useDailyRecordGoalsStore((state) => state.setDailyGoalsSummary);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  // FIXME : 2026.07.11 by yang 스케쥴러로 자정시 하루 기준으로 데이터 초기화 로직이 필요함. => useDailyGoalsExpiry 훅을 사용하여 하루 목표 마감 예정 일시가 현재 시각보다 이전이면 하루 목표를 초기화하도록 함.
  const { request: getDailyGoals } = useAPIRequest<DailyGoalsSummaryResponse, DailyGoalsRequest>(get_daily_goals_api);

  useEffect(() => {
    if (!isLoggedIn || hasLoadedDailyGoals) return;

    const loadData = async () => {
      // FIXME : 2026.05.01 추후 radish로 캐싱된 데이터가 있다면 API 호출을 하지 않고 캐싱된 데이터를 사용하도록 변경
      const result = await getDailyGoals({
        record_date: toLocalDateKey(new Date()),
        include_streak: true,
      });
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
