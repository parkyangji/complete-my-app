import { nanoid } from "nanoid"
import { create } from "zustand"
import type { GoalState, GoalLevel, GoalItem } from "../api/types"

interface GoalSetupStore {
  goals: GoalState
  isEmptyGoals: () => boolean
  addGoal: (level: GoalLevel, content: string) => void
  removeGoal: (level: GoalLevel, id: string) => void
  setGoals: (goals: GoalState) => void
  resetGoals: () => void
}

const initialGoals: GoalState = {
  low: [],
  mid: [],
  high: [],
}

// set: store 값을 변경할 때 사용 , get: store의 현재 값을 읽을 때 사용
export const useGoalSetupStore = create<GoalSetupStore>((set, get) => ({
  goals: initialGoals,

  isEmptyGoals: (): boolean => {
    const { low, mid, high } = get().goals;
    return low.length === 0 && mid.length === 0 && high.length === 0;
  },

  addGoal: (level, content) =>
    set((state) => {
      const trimmedContent = content.trim()
      if (!trimmedContent) return state

      const isDuplicate = state.goals[level].some(
        (goal) => goal.content.trim() === trimmedContent
      )

      if (isDuplicate) return state

      const newGoal: GoalItem = {
        id: nanoid(),
        content: trimmedContent,
      }

      const result = {
        goals: {
          ...state.goals,
          [level]: [...state.goals[level], newGoal],
        },
      }
      // console.log("addGoal - ", result);
      return result;
    }),

  removeGoal: (level, id) =>
    set((state) => {
      const result = {
        goals: {
          ...state.goals,
          [level]: state.goals[level].filter((goal) => goal.id !== id),
        },
      }
      // console.log("removeGoal - ", result);
      return result
    }),

  setGoals: (goals) => set({ goals }),

  resetGoals: () => set({ goals: initialGoals }),
}))