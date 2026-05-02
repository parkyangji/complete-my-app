import { set_daily_condition_api } from "../../api/api";
import type { ConditionRequest, GoalLevel, UserGoal } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import useRequireLogin from "../../hooks/useRequireLogin";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";

function NotTodayCondition() {
  const requireLogin = useRequireLogin();

  const setUserGoals = useDailyRecordGoalsStore((state) => state.setUserGoals);
  const setSelectedTodayCondition = useDailyRecordGoalsStore((state) => state.setSelectedTodayCondition);

  const { request: set_daily_condition } = useAPIRequest<UserGoal[], ConditionRequest>(
    (params) => set_daily_condition_api(params)
  );

  const conditionClick = async (e : React.MouseEvent) => {
    e.preventDefault();
    if (!requireLogin()) {
      return;
    }

    const target = e.currentTarget as HTMLElement;
    const condition_type = target.dataset.condition as GoalLevel;
    const result = await set_daily_condition({condition_type});
    console.log("conditionClick - ", result);
    if (result.content) {
      setSelectedTodayCondition(condition_type);
      setUserGoals(result.content);
    }
  }

  return (
    <div>
      <p className="text-description font-bold leading-normal text-brand">
        오늘의 컨디션을 선택해주세요!
      </p>
      <p className="mt-2 text-description leading-normal text-[#b1b1b1]">
        하루 목표를 달성하면 보람찬 하루를 보낼 수 있어요.
      </p>

      <div className="mt-5 space-y-3">
        {(["low", "mid", "high"] as GoalLevel[]).map((level) => (
          <button
            key={level}
            type="button"
            onClick={conditionClick}
            data-condition={level}
            className="flex py-2.5 w-full items-center justify-center rounded-[10px] bg-sub-brand text-title font-bold tracking-[-0.03em] text-brand"
          >
            {level.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  )
}

export default NotTodayCondition
