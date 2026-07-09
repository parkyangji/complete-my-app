import { useEffect, useRef } from "react";
import type { GoalItem } from "../../../api/types";
import GoalListItem from "./GoalListItem"

interface GoalListProps {
  goals: GoalItem[],
  onRemoveGoal: (id: string) => void
}

function GoalList({ goals, onRemoveGoal }: GoalListProps) {
  // onAddGoal()로 zustand 상태는 바뀌지만, React가 아직 새 목표를 DOM에 그리기 전일 수 있어요. 따라서 목록을 그리는 div를 ref로 가져와서, goals.length가 바뀔 때마다 스크롤을 맨 아래로 내리도록 useEffect를 사용합니다. prevGoalsLengthRef을 사용하는 이유는 이전/다음 버튼 클릭시에는 스크롤이 동작하지 않도록 하기 위해서입니다.
  const prevGoalsLengthRef = useRef(goals.length);
  const listRef = useRef<HTMLDivElement>(null); // GoalList 컴포넌트의 div를 참조하기 위한 ref (React에서 DOM 요소나 컴포넌트 인스턴스를 직접 참조할 수 있게 해주는 기능입니다. 가상 요소를 직접 조작할 수 있게 해줍니다.)
  useEffect(() => {
    const prevGoalsLength = prevGoalsLengthRef.current;
    const isAddedGoal = goals.length > prevGoalsLength;

    if (isAddedGoal) {
      const goalList = listRef.current;

      goalList?.scrollTo({
        top: goalList.scrollHeight,
        behavior: "smooth",
      });
    }

    prevGoalsLengthRef.current = goals.length;
  }, [goals.length]);

  if (goals.length === 0) {
    return <></>;
  }

  return (
    <div ref={listRef} id="goal-list" className="min-h-0 flex-1 overflow-y-auto mt-4 pr-1">
      {goals.map((goal) => {
        return <GoalListItem goal={goal} key={goal.id} onRemoveGoal={onRemoveGoal} />
      })}
    </div>
  )
}

export default GoalList
