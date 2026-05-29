import { useDailyRecordGoalsStore } from "./useDailyRecordGoalStore";
import { useGoalSetupStore } from "./useGoalSetupStore";
import { useLoginStore } from "./useUserStore";

export function resetUserSessionStores() {
  useDailyRecordGoalsStore.getState().resetDailyGoals();
  useGoalSetupStore.getState().resetGoals();
  useLoginStore.getState().setLogout();
}
