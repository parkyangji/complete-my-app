import { useNavigate } from "react-router";
import { ROUTES } from "../constants/routes";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";
import { useModalStore } from "../store/useModalStore";
import useRequireLogin from "./useRequireLogin";

export function useConfirmGoalSetupMove() {
  const navigate = useNavigate();
  const requireLogin = useRequireLogin();
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);
  const confirmModal = useModalStore((state) => state.confirmModal);

  return async () => {
    if (!requireLogin()) {
      return false;
    }
    if (isSuccess) {
      // const isConfirm = confirm("오늘의 목표를 이미 달성하셨습니다. 목표를 재설정하면 내일부터 새로운 목표를 시작합니다. 목표를 재설정하시겠습니까?");
      const isConfirm = await confirmModal({
        title: '오늘의 목표를 이미 달성하셨습니다.',
        message: '목표를 재설정하면 내일부터 새로운 목표를 시작합니다. 목표를 재설정하시겠습니까?',
      });
      if (!isConfirm) {
        return false;
      }
    }

    if (selectedTodayCondition) {
      // const isConfirm = confirm("목표를 재설정하면 오늘의 기록이 초기화됩니다. 목표를 재설정하시겠습니까?");
      const isConfirm = await confirmModal({
        title: '목표를 재설정하시겠습니까?',
        message: '오늘의 기록이 초기화됩니다. 목표를 재설정하시겠습니까?',
      });
      if (!isConfirm) {
        return false;
      }
    }

    navigate(ROUTES.SETUP);

    return true;
  };
}