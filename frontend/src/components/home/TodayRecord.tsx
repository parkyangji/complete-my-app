import { useEffect } from "react";
import { get_daily_goals_api } from "../../api/api";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore, type DailyGoals } from "../../store/useDailyRecordGoalStore";
import NotTodayCondition from "./NotTodayCondition"

function TodayRecord() {
  // 최초 로드시 -> 오늘 선택된 컨디션 값, 오늘 수행한 목표 값, 사용자의 컨디션 목표 값 (모두 불러와야한다.)
  const setDailyGoals = useDailyRecordGoalsStore((state) => state.setDailyGoals);
  const { request: get_daily_goals } = useAPIRequest<DailyGoals, void>(() => get_daily_goals_api());

  useEffect(()=>{
    const loadData = async () => {
      const result = await get_daily_goals();
      console.log(result)
    };
    loadData();
  }, []);

  return (
  <>
    <NotTodayCondition />
  </>)
}

export default TodayRecord