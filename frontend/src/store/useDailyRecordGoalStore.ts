import { create } from "zustand"
import type { DailyGoalsSummaryResponse, DailyRecordGoal, GoalLevel, RecordStatus, UserGoal } from "../api/types";

interface DailyRecordGoalsStore {
  dailyRecordGoals : DailyGoalsSummaryResponse;
  hasLoadedDailyGoals: boolean;
  setDailyGoalsSummary: (dailyRecordGoals: DailyGoalsSummaryResponse) => void;
  setSelectedTodayCondition: (selected_today_condition: GoalLevel | null) => void;
  setDailyRecordGoals: (daily_record_goals: DailyRecordGoal[]) => void; // 오늘 기록
  setUserGoals: (user_goals: UserGoal[]) => void; // 해당 컨디션 목표값
  setIsSuccess : (is_success: boolean) => void;
  setRecordStatus: (record_status: RecordStatus | null) => void;
  setHasLoadedDailyGoals: (hasLoadedDailyGoals: boolean) => void;
  setStreakCount: (streak_count: number | null) => void;
  resetDailyGoals: () => void;
}

const initialState: DailyGoalsSummaryResponse = {
  record_date: null,
  current_record_date: null,
  current_day_ends_at: null,
  selected_today_condition: null,
  is_success : false,
  record_status : null,
  scheduled_day_ends_at : null,
  daily_record_goals: [],
  user_goals: [],
  streak_count: null,
};

export const useDailyRecordGoalsStore = create<DailyRecordGoalsStore>((set) => ({
  dailyRecordGoals: initialState,
  hasLoadedDailyGoals: false,

  // 하루 목표 요약 전체 반영
  setDailyGoalsSummary: (dailyRecordGoals) =>
    set((state) => ({
      dailyRecordGoals: {
        ...dailyRecordGoals,
        streak_count: dailyRecordGoals.streak_count ?? state.dailyRecordGoals.streak_count,
      },
    })),

  // 사용자 컨디션 선택 여부
  setSelectedTodayCondition: (selected_today_condition) =>
    set((state) => ({
      dailyRecordGoals: { ...state.dailyRecordGoals, selected_today_condition },
    })),

  // 사용자 하루 기록
  setDailyRecordGoals: (daily_record_goals) =>
    set((state) => ({
      dailyRecordGoals: { ...state.dailyRecordGoals, daily_record_goals },
    })),

  // 컨디션에 따른 사용자 목표
  setUserGoals: (user_goals) =>
    set((state) => ({
      dailyRecordGoals: { ...state.dailyRecordGoals, user_goals },
    })),

  // 오늘 성공 여부
  setIsSuccess: (is_success) =>  
    set((state) => ({
      dailyRecordGoals: { ...state.dailyRecordGoals, is_success },
    })),

  // 오늘 기록 상태
  setRecordStatus: (record_status) =>
    set((state) => ({
      dailyRecordGoals: { ...state.dailyRecordGoals, record_status },
    })),

  // 로그인 세션 기준 하루 목표 조회 여부
  setHasLoadedDailyGoals: (hasLoadedDailyGoals) =>
    set({
      hasLoadedDailyGoals,
    }),
  
  setStreakCount: (streak_count) =>
    set((state) => ({
      dailyRecordGoals: {
        ...state.dailyRecordGoals,
        streak_count: streak_count ?? state.dailyRecordGoals.streak_count,
      },
    })),

  // 전체 리셋
  resetDailyGoals: () =>
    set({
      dailyRecordGoals: initialState,
      hasLoadedDailyGoals: false,
  }),
}));
