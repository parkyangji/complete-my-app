import { useEffect } from "react";
import { get_daily_goals_api } from "../../api/api";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import NotTodayCondition from "./NotTodayCondition"
import HasTodayCondition from "./HasTodayCondition";
import TodayGoalRecord from "./TodayGoalRecord";
import type { DailyGoalsSummaryResponse } from "../../api/types";

function TodayRecord() {
  // 최초 로드시 -> 오늘 선택된 컨디션 값, 오늘 수행한 목표 값, 사용자의 컨디션 목표 값 (모두 불러와야한다.)
  // const getDailyGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals);
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);

  const setSelectedTodayCondition = useDailyRecordGoalsStore((state) => state.setSelectedTodayCondition);
  const setDailyRecord = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setUserGoals = useDailyRecordGoalsStore((state) => state.setUserGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  const { request: get_daily_goals } = useAPIRequest<DailyGoalsSummaryResponse, void>(() => get_daily_goals_api());

  useEffect(()=>{
    const loadData = async () => {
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

  // console.log(getDailyGoals);

  return (
    <>
      {selectedTodayCondition
      ? (<>
        <HasTodayCondition />
        <TodayGoalRecord />
        </>)
      : <NotTodayCondition />}
    </>
  )
}

export default TodayRecord