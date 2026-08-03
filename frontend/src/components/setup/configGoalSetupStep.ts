import type { ComponentType } from "react";
import GoalSetupCompleteStep from "./GoalSetupCompleteStep";
import GoalSetupHighStep from "./GoalSetupHighStep";
import GoalSetupIntroStep from "./GoalSetupIntroStep";
import GoalSetupLowStep from "./GoalSetupLowStep";
import GoalSetupMidStep from "./GoalSetupMidStep";
import type { GoalState, UserGoal } from "../../api/types";
import { nanoid } from "nanoid";

export type GoalSetupStep = {
  id: string,
  component: ComponentType,
  buttons: { label: string, action: string }[]
}

export const goalSetupSteps : GoalSetupStep[] = [
  {
    id: 'intro',
    component: GoalSetupIntroStep,
    buttons: [{ label: '다음', action: 'next' }],
  },
  {
    id: 'low',
    component: GoalSetupLowStep,
    buttons: [{ label: '다음', action: 'next' }],
  },
  {
    id: 'mid',
    component: GoalSetupMidStep,
    buttons: [
      { label: '이전', action: 'prev' },
      { label: '다음', action: 'next' },
    ],
  },
  {
    id: 'high',
    component: GoalSetupHighStep,
    buttons: [
      { label: '이전', action: 'prev' },
      { label: '완료', action: 'submit' },
    ],
  },
  {
    id: 'complete',
    component: GoalSetupCompleteStep,
    buttons: [{ label: '홈으로', action: 'home' }],
  },
];

export const toGoalState = (userGoals: UserGoal[]): GoalState => ({
  low: userGoals
    .filter((goal) => goal.condition_type === "low")
    .map((goal) => ({
      id: nanoid(),
      content: goal.goal_title,
    })),
  mid: userGoals
    .filter((goal) => goal.condition_type === "mid")
    .map((goal) => ({
      id: nanoid(),
      content: goal.goal_title,
    })),
  high: userGoals
    .filter((goal) => goal.condition_type === "high")
    .map((goal) => ({
      id: nanoid(),
      content: goal.goal_title,
    })),
});