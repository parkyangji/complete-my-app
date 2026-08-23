import { create } from "zustand"
import type { DailyGoalsSummaryResponse, DailyRecordGoal, GoalLevel, RecordStatus, UserGoal } from "../api/types";

interface DailyRecordGoalsStore {
  dailyRecordGoals : DailyGoalsSummaryResponse;
  hasLoadedDailyGoals: boolean;
  setSelectedTodayCondition: (selected_today_condition: GoalLevel | null) => void;
  setDailyRecordGoals: (daily_record_goals: DailyRecordGoal[]) => void; // 오늘 기록
  setUserGoals: (user_goals: UserGoal[]) => void; // 해당 컨디션 목표값
  setIsSuccess : (is_success: boolean) => void;
  setRecordStatus: (record_status: RecordStatus | null) => void;
  setDailyGoalsSummary: (dailyRecordGoals: DailyGoalsSummaryResponse) => void;
  setHasLoadedDailyGoals: (hasLoadedDailyGoals: boolean) => void;
  resetDailyGoals: () => void;
}

const initialState: DailyGoalsSummaryResponse = {
  selected_today_condition: null,
  is_success : false,
  record_status : null,
  scheduled_day_ends_at : null,
  daily_record_goals: [],
  user_goals: [],
};

export const useDailyRecordGoalsStore = create<DailyRecordGoalsStore>((set) => ({
  dailyRecordGoals: initialState,
  hasLoadedDailyGoals: false,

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

  // 하루 목표 요약 전체 반영
  setDailyGoalsSummary: (dailyRecordGoals) =>
    set({
      dailyRecordGoals,
    }),

  // 로그인 세션 기준 하루 목표 조회 여부
  setHasLoadedDailyGoals: (hasLoadedDailyGoals) =>
    set({
      hasLoadedDailyGoals,
    }),

  // 전체 리셋
  resetDailyGoals: () =>
    set({
      dailyRecordGoals: initialState,
      hasLoadedDailyGoals: false,
  }),
}));

// interface DailyRecordGoalsStore {
//   dailyRecordGoals : DailyRecordGoal | null,
//   setDailyRecordGoals: (condition : string , goal_title : string) => void,
// }

// const initDailyRecordGoal = null;

// export const useDailyRecordGoalsStore = create<DailyRecordGoalsStore>((set) => {
//   return {
//     dailyRecordGoals : initDailyRecordGoal,
//     setDailyRecordGoals : (condition, goal_title) => {
//         set((state) => {
//           // 1. 기존 데이터가 없을 경우를 대비해 기본값 설정
//           const currentGoals = state.dailyRecordGoals?.goal_titles || [];
//           return {
//             dailyRecordGoals: {
//               ...state.dailyRecordGoals,
//               condition: condition, // 컨디션도 업데이트
//               // 2. 기존 배열에 새 타이틀 추가 (중복 방지를 원하면 여기서 로직 추가)
//               goal_titles: [...currentGoals, goal_title]
//             }
//           };
//         });
//     }
//   }
// })
