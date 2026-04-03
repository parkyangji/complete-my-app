import { create } from "zustand"
import type { GoalLevel } from "./useGoalSetupStore"

export interface UserGoalParam {
  condition_type : GoalLevel,
  goal_title : string,
}

export interface UserGoal extends UserGoalParam {
  is_active: string
}

export interface DailyRecord {
  selected_condition_type : GoalLevel,
  is_sucess : boolean,
  memo : string,
  record_date : Date
}

export interface DailyGoals {
  has_today_condition : boolean,
  daily_record : DailyRecord | null,
  user_goals : UserGoal[] | null
}

interface DailyRecordGoalsStore extends DailyGoals {
  setDailyGoals: (data: DailyGoals) => void; // 최초 모든 데이터
  setDailyRecord: (daily_record: DailyRecord | null) => void; // 오늘 기록
  setUserGoals: (user_goals: UserGoal[] | null) => void; // 해당 컨디션 목표값
  resetDailyGoals: () => void;
}

const initialState: DailyGoals = {
  has_today_condition: false,
  daily_record: null,
  user_goals: null,
};

export const useDailyRecordGoalsStore = create<DailyRecordGoalsStore>((set) => ({
  ...initialState,

  // 전부 셋팅
  setDailyGoals: (data) =>
    set({
      has_today_condition: data.has_today_condition,
      daily_record: data.daily_record,
      user_goals: data.user_goals,
    }),

  // 전체 리셋
  resetDailyGoals: () =>
    set({
      ...initialState,
    }),

  // 하루 기록만 셋팅
  setDailyRecord: (daily_record) =>
    set({
      daily_record,
    }),

  // 사용자 목표만 셋팅
  setUserGoals: (user_goals) =>
    set({
      user_goals,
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