import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";
import useRequireLogin from "./useRequireLogin";

export function useConfirmGoalSetupMove() {
  const requireLogin = useRequireLogin();
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);

  return () => {
    if (!requireLogin()) {
      return false;
    }
    if (isSuccess) {
      const isConfirm = confirm("오늘의 목표를 이미 달성하셨습니다. 목표를 재설정하면 내일부터 새로운 목표를 시작합니다. 목표를 재설정하시겠습니까?");
      if (!isConfirm) {
        return false;
      }
    }

    if (selectedTodayCondition) {
      const isConfirm = confirm("목표를 재설정하면 오늘의 기록이 초기화됩니다. 목표를 재설정하시겠습니까?");
      if (!isConfirm) {
        return false;
      }
    }

    return true;
  };
}