import { set_daily_goal_record_api } from "../../api/api";
import type { setDailyGoalSummaryResponse, UserGoalRequest } from "../../api/types";
import GoalSuccessCheckbox from "../common/GoalSuccessCheckbox";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore} from "../../store/useDailyRecordGoalStore";
import { createUniqueKey } from "../../utils/utils";
import { useAlertStore } from "../../store/useAlertStore";

/**
 * 오늘의 목표 목록을 표시하는 컴포넌트
 */
function TodayGoalRecord() {
  const setDailyRecordGoals = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);
  const setRecordStatus = useDailyRecordGoalsStore((state) => state.setRecordStatus);
  const setStreakCount = useDailyRecordGoalsStore((state) => state.setStreakCount);
  const showAlert = useAlertStore((state) => state.showAlert);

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
      // return alert('이미 성공 처리된 항목 입니다.');
      return showAlert({
        type: 'error',
        message: '이미 성공 처리된 항목 입니다.',
      });
    }

    const result = await set_daily_goal_record({
      condition_type : selectedTodayCondition,
      goal_title : goalTitle,
    });

    if (result.content) {
      setIsSuccess(result.content.is_success);
      setRecordStatus(result.content.record_status);
      setDailyRecordGoals(result.content.daily_record_goals);
      setStreakCount(result.content.streak_count);

      if (result.content.is_success) { // 성공했을 때만 alert를 띄우도록
        // alert('축하합니다! 오늘의 목표를 모두 완료했어요!');
        showAlert({
          type: 'success',
          message: '축하합니다! 오늘의 목표를 모두 완료했어요!',
        });
      }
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
          
          // TODO : goal_title 기준이 아닌 goal_id 기준으로 변경 필요
          return (
            <button
              key={uniqueKey}
              type="button"
              onClick={() => onGoalItemClick(goal.goal_title, isSuccess)}
              className="flex w-full items-center gap-3 text-left"
            >
              <GoalSuccessCheckbox isSuccess={isSuccess} goal_title={goal.goal_title} />
            </button>
          );
        })}
      </div>

    </div>
  )
}

export default TodayGoalRecord
