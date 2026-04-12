import type { GoalLevel } from "../../../api/types";
import { useGoalSetupStore } from "../../../store/useGoalSetupStore"
import GoalInput from "./GoalInput"
import GoalList from "./GoalList"

interface GoalLevelProps {
  level : GoalLevel
}

function GoalSection({level} : GoalLevelProps){
  const goals = useGoalSetupStore((state) => state.goals[level]);
  const onAddGoal = useGoalSetupStore((state) => state.addGoal);
  const onRemoveGoal = useGoalSetupStore((state) => state.removeGoal);

  return (
    <div className="self-stretch flex-1">
      <GoalInput
        onAddGoal={(content) => onAddGoal(level, content)}
      />
  
      <GoalList
        goals={goals}
        onRemoveGoal={(id) => onRemoveGoal(level, id)}
      />
    </div>
  )
}

export default GoalSection