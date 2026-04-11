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

export interface DailyRecordGoal {
  daily_record_id : number,
  user_goal_id : number,
  goal_title_snapshot : string,
  condition_type_snapshot : string
}

export interface setDailyGoalReturn {
  is_success : boolean,
  daily_record_goals : DailyRecordGoal[],
}

export interface DailyGoals {
  selected_today_condition : GoalLevel | null,
  is_success : boolean,
  daily_record_goals : DailyRecordGoal[],
  user_goals : UserGoal[]
}

interface DailyRecordGoalsStore {
  dailyRecordGoals : DailyGoals;
  setSelectedTodayCondition: (selected_today_condition: GoalLevel | null) => void;
  setDailyRecordGoals: (daily_record_goals: DailyRecordGoal[]) => void; // 오늘 기록
  setUserGoals: (user_goals: UserGoal[]) => void; // 해당 컨디션 목표값
  setIsSuccess : (is_success: boolean) => void;
  resetDailyGoals: () => void;
}

const initialState: DailyGoals = {
  selected_today_condition: null,
  is_success : false,
  daily_record_goals: [],
  user_goals: [],
};

export const useDailyRecordGoalsStore = create<DailyRecordGoalsStore>((set) => ({
  dailyRecordGoals: initialState,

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

  setIsSuccess: (is_success) =>  
    set((state) => ({
      dailyRecordGoals: { ...state.dailyRecordGoals, is_success },
    })),

  // 전체 리셋
  resetDailyGoals: () =>
    set({
      dailyRecordGoals: initialState,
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