import { useEffect } from "react";
import { get_daily_goals_api } from "../../api/api";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import type { DailyGoalsSummaryResponse } from "../../api/types";
import PerfectionCheckSection from "./PerfectionCheckSection";
import TodayGoalSection from "./TodayGoalSection";

function TodayRecord() {
  const setSelectedTodayCondition = useDailyRecordGoalsStore((state) => state.setSelectedTodayCondition);
  const setDailyRecord = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setUserGoals = useDailyRecordGoalsStore((state) => state.setUserGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  const { request: get_daily_goals } = useAPIRequest<DailyGoalsSummaryResponse, void>(() => get_daily_goals_api());

  useEffect(()=>{
    const loadData = async () => {
      // TODO : 2026.05.01 추후 radish로 캐싱된 데이터가 있다면 API 호출을 하지 않고 캐싱된 데이터를 사용하도록 변경
      const result = await get_daily_goals();
      console.log(result)
      if (!result.content) return;
      setSelectedTodayCondition(result.content.selected_today_condition);
      setIsSuccess(result.content.is_success);

      if (result.content.selected_today_condition) {
        setDailyRecord(result.content.daily_record_goals);
        setUserGoals(result.content.user_goals);
      } else {
        resetDailyGoals();
      }
    };
    loadData();
  }, []);

  return (
    <>
      <TodayGoalSection />
      <PerfectionCheckSection />
    </>
  )
}

export default TodayRecord
