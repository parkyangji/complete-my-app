import { faClose } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import type { GoalItem } from "../../../api/types";

interface GoalListItemProps {
  goal: GoalItem,
  onRemoveGoal: (id: string) => void
}

function GoalListItem({ goal, onRemoveGoal }: GoalListItemProps) {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1 pl-4 text-[17px] leading-[1.5] tracking-[-0.02em] text-[#111111]">
        {goal.content}
      </div>
      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-full text-[#c8c8c8] transition hover:bg-neutral-100 hover:text-[#8d8d8d]"
        aria-label="목표 삭제"
        onClick={() => onRemoveGoal(goal.id)}
      >
        <FontAwesomeIcon icon={faClose} className="text-[18px]" />
      </button>
    </div>
  )
}

export default GoalListItem
