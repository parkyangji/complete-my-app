import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import { formatGoalLevelLabel } from "../../utils/utils";

/**
 * 오늘의 컨디션이 선택된 경우 보여지는 컴포넌트
 */
function HasTodayCondition() {
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const userGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.user_goals);
  const dailyRecordGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.daily_record_goals);
  const streakCount = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.streak_count);

  const todayGoalsCount = userGoals.length;
  const successGoalsCount = dailyRecordGoals.length;
  const successPercentage = todayGoalsCount > 0 ? Math.round((successGoalsCount / todayGoalsCount) * 100) : 0;

  return (
    <>
      <div className="py-3 grid grid-cols-3 items-center text-center">
        <div className="border-r border-[#dfdfdf] px-2">
          <p className="text-[0.875rem] text-[#080808]">오늘의 컨디션</p>
          <p className="mt-2 text-title font-bold leading-none tracking-[-0.04em] text-[#080808]">
            {selectedTodayCondition && formatGoalLevelLabel(selectedTodayCondition)}
          </p>
        </div>
        <div className="border-r border-[#dfdfdf] px-2">
          <p className="text-[0.875rem] text-[#080808]">오늘의 목표</p>
          <p className="mt-2 text-title font-bold leading-none tracking-[-0.04em] text-[#080808]">
            {successGoalsCount}/{todayGoalsCount}
          </p>
        </div>
        <div className="px-2">
          <p className="text-[0.875rem] text-[#080808]">연속 기록</p>
          <p className="mt-2 text-title font-bold leading-none tracking-[-0.04em] text-[#080808]">
            {streakCount}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#dedede]">
          <div
            className="h-full rounded-full bg-[#356ff6] transition-all duration-500"
            style={{ width: `${successPercentage}%` }}
          />
        </div>
        <span className="text-body font-bold text-[#080808]">{successPercentage}%</span>
      </div>
    </>
  )
}

export default HasTodayCondition
