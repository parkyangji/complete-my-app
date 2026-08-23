import { set_daily_goal_record_api } from "../../api/api";
import type { setDailyGoalSummaryResponse, UserGoalRequest } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore} from "../../store/useDailyRecordGoalStore";
import { createUniqueKey } from "../../utils/utils";

/**
 * 오늘의 목표 목록을 표시하는 컴포넌트
 */
function TodayGoalRecord() {
  const setDailyRecordGoals = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);
  const setRecordStatus = useDailyRecordGoalsStore((state) => state.setRecordStatus);

  const { request : set_daily_goal_record } = useAPIRequest<setDailyGoalSummaryResponse, UserGoalRequest>(
    set_daily_goal_record_api
  ); 

  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isCompleted = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);
  const userGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.user_goals);
  const dailyRecordGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.daily_record_goals);
  const successGoalSet = new Set(dailyRecordGoals.map(record => record.goal_title_snapshot));

  const onGoalItemClick = async (goalTitle: string, isSuccess: boolean) => {
    if (isSuccess || !selectedTodayCondition) {
      return alert('이미 성공 처리된 항목 입니다.');
    }

    const result = await set_daily_goal_record({
      condition_type : selectedTodayCondition,
      goal_title : goalTitle,
    });

    if (result.content) {
      setIsSuccess(result.content.is_success);
      setRecordStatus(result.content.record_status);
      setDailyRecordGoals(result.content.daily_record_goals);
    }
  }

  return (
    <div className="relative mt-5 pb-1">
      {isCompleted && (
        <>
          <p className="text-[0.875rem] font-bold leading-normal text-brand">
            오늘의 목표를 모두 완료했어요!
          </p>
        </>
      )}

      <div className={`space-y-3 ${isCompleted ? "mt-5" : "mt-4"}`}>
        {userGoals.map((goal, index) => {
          const uniqueKey = createUniqueKey(goal.goal_title, index);
          const isSuccess = successGoalSet.has(goal.goal_title);

          return (
            <button
              key={uniqueKey}
              type="button"
              onClick={() => onGoalItemClick(goal.goal_title, isSuccess)}
              className="flex w-full items-center gap-3 text-left"
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-[3px] border-2 text-[0.875rem] font-bold ${
                  isSuccess
                    ? "border-[#d7d7d7] bg-white text-[#d7d7d7]"
                    : "border-[#2d2d2d] bg-white text-transparent"
                }`}
              >
                ✓
              </span>
              <span
                className={`text-body font-semibold leading-normal tracking-[-0.02em] ${
                  isSuccess ? "text-[#cdcdcd] line-through" : "text-[#080808]"
                }`}
              >
                {goal.goal_title}
              </span>
            </button>
          );
        })}
      </div>

    </div>
  )
}

export default TodayGoalRecord
