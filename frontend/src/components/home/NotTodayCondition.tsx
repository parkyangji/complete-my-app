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
      <p className="text-[0.85rem] font-bold leading-normal text-[#1d62f0]">
        오늘의 컨디션을 선택해주세요!
      </p>
      <p className="mt-2 text-[0.85rem] leading-normal text-[#b1b1b1]">
        하루 목표를 달성하면 보람찬 하루를 보낼 수 있어요.
      </p>

      <div className="mt-5 space-y-3">
        {(["low", "mid", "high"] as GoalLevel[]).map((level) => (
          <button
            key={level}
            type="button"
            onClick={conditionClick}
            data-condition={level}
            className="flex py-2.5 w-full items-center justify-center rounded-[10px] bg-[#dfe8ff] text-[1.3rem] font-bold tracking-[-0.03em] text-[#1d62f0]"
          >
            {level.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  )
}

export default NotTodayCondition
