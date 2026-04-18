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
    <div className="flex flex-1 flex-col pt-6">
      {goals.map((goal) => {
        return <GoalListItem goal={goal} key={goal.id} onRemoveGoal={onRemoveGoal} />
      })}
    </div>
  )
}

export default GoalList
