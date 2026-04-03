import { faClose } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import type { GoalItem } from "../../../store/useGoalSetupStore"

interface GoalListItemProps {
  goal: GoalItem,
  onRemoveGoal: (id: string) => void
}

function GoalListItem({ goal, onRemoveGoal }: GoalListItemProps) {

  function handleRemoveGoal(id : string) {
    onRemoveGoal(id);
  }

  return (
    <div className="self-stretch px-5 py-2.5 inline-flex justify-start items-center gap-2.5 overflow-hidden">
      <div className="flex-1 justify-start text-black text-base font-normal font-['Inter'] leading-6">{goal.content}</div>
      <button type="button" className="w-8 h-8 flex items-center justify-center rounded-md hover:bg-gray-100" aria-label="목표 삭제" 
        onClick={() => handleRemoveGoal(goal.id)}>
        <FontAwesomeIcon icon={faClose} className="text-gray-500" />
      </button>
    </div>
  )
}

export default GoalListItem