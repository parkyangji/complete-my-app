import { useDailyRecordGoalsStore } from "./useDailyRecordGoalStore";
import { useGoalSetupStore } from "./useGoalSetupStore";
import { useMypageSummaryStore } from "./useMypageSummaryStore";
import { useLoginStore } from "./useUserStore";

export function resetUserSessionStores() {
  useDailyRecordGoalsStore.getState().resetDailyGoals();
  useGoalSetupStore.getState().resetGoals();
  useMypageSummaryStore.getState().resetMypageSummary();
  useLoginStore.getState().setLogout();
}
