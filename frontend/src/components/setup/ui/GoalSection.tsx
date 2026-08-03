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

  const addGoal = (content: string) => {
    onAddGoal(level, content);
  }

  const removeGoal = (id: string) => {
    onRemoveGoal(level, id);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <GoalInput onAddGoal={addGoal} />
  
      <GoalList goals={goals} onRemoveGoal={removeGoal}
      />
    </div>
  )
}

export default GoalSection
