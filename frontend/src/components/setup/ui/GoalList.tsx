import type { GoalItem } from "../../../api/types";
import GoalListItem from "./GoalListItem"

interface GoalListProps {
  goals: GoalItem[],
  onRemoveGoal: (id: string) => void
}

function GoalList({ goals, onRemoveGoal }: GoalListProps) {
  if (goals.length === 0) {
    return <></>;
  }
  return (
    <div className="min-h-0 flex-1 overflow-y-auto pt-4">
      {goals.map((goal) => {
        return <GoalListItem goal={goal} key={goal.id} onRemoveGoal={onRemoveGoal} />
      })}
    </div>
  )
}

export default GoalList
