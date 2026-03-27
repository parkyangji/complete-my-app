import { nanoid } from "nanoid"
import { create } from "zustand"

export type GoalLevel = "low" | "mid" | "high"

export interface GoalItem {
  id: string // nanoid 로 생성한 id
  content: string
}

export interface GoalState {
  low: GoalItem[]
  mid: GoalItem[]
  high: GoalItem[]
}

interface GoalSetupStore {
  goals: GoalState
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

export const useGoalSetupStore = create<GoalSetupStore>((set) => ({
  goals: initialGoals,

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