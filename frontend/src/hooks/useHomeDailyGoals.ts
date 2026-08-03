import { useEffect } from "react";
import { get_daily_goals_api } from "../api/api";
import type { DailyGoalsSummaryResponse } from "../api/types";
import { useAPIRequest } from "./useAPIRequest";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

export function useHomeDailyGoals(isLoggedIn: boolean) {
  const setSelectedTodayCondition = useDailyRecordGoalsStore((state) => state.setSelectedTodayCondition);
  const setDailyRecord = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setUserGoals = useDailyRecordGoalsStore((state) => state.setUserGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);
  const setRecordStatus = useDailyRecordGoalsStore((state) => state.setRecordStatus);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  // TODO : 2026.07.11 by yang 스케쥴러로 자정시 하루 기준으로 데이터 초기화 로직이 필요함.
  const { request: getDailyGoals } = useAPIRequest<DailyGoalsSummaryResponse, void>(get_daily_goals_api);

  useEffect(() => {
    if (!isLoggedIn) return;

    const loadData = async () => {
      // TODO : 2026.05.01 추후 radish로 캐싱된 데이터가 있다면 API 호출을 하지 않고 캐싱된 데이터를 사용하도록 변경
      const result = await getDailyGoals();
      console.log("useHomeDailyGoals - ", result);
      if (!result.content) return;

      setSelectedTodayCondition(result.content.selected_today_condition);
      setIsSuccess(result.content.is_success);
      setUserGoals(result.content.user_goals);
      setRecordStatus(result.content.record_status);
      
      if (result.content.selected_today_condition) {
        setDailyRecord(result.content.daily_record_goals);
      } else {
        resetDailyGoals();
      }
    };

    loadData();
  }, []);
}
