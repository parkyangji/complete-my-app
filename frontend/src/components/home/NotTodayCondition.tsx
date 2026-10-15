import { set_daily_condition_api } from "../../api/api";
import type { ConditionRequest, DailyGoalsSummaryResponse, GoalLevel } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import useRequireLogin from "../../hooks/useRequireLogin";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import { formatGoalLevelLabel } from "../../utils/utils";

/**
 * 오늘의 컨디션이 선택되지 않은 경우 보여지는 컴포넌트
 */
function NotTodayCondition() {
  const requireLogin = useRequireLogin();

  const setDailyGoalsSummary = useDailyRecordGoalsStore((state) => state.setDailyGoalsSummary);
  const setHasLoadedDailyGoals = useDailyRecordGoalsStore((state) => state.setHasLoadedDailyGoals);

  const { request: set_daily_condition } = useAPIRequest<DailyGoalsSummaryResponse, ConditionRequest>(
    set_daily_condition_api, true
  );

  const conditionClick = async (e : React.MouseEvent) => {
    e.preventDefault();
    if (!requireLogin()) {
      return;
    }

    const target = e.currentTarget as HTMLElement;
    const condition_type = target.dataset.condition as GoalLevel;
    const result = await set_daily_condition({condition_type});
    // console.log("conditionClick - ", result);
    if (result.content) {
      setDailyGoalsSummary(result.content);
      setHasLoadedDailyGoals(true);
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
            className="app-btn flex w-full items-center justify-center text-title"
          >
            {formatGoalLevelLabel(level)}
          </button>
        ))}
      </div>
    </div>
  )
}

export default NotTodayCondition
