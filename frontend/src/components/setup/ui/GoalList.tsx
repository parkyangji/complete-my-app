import type { GoalItem } from "../../../store/useGoalSetupStore"
import GoalListItem from "./GoalListItem"

interface GoalListProps {
  goals: GoalItem[],
  onRemoveGoal: (id: string) => void
}

function GoalList({ goals, onRemoveGoal }: GoalListProps) {
  if (goals.length === 0) {
    return <></>;
  }
  /**
   * 1. 함수의 생명주기 (Life Cycle)
생성 (Birth): goals.map이 실행되면서 () => onRemoveGoal(goal.id)라는 화살표 함수가 만들어지고, GoalListItem의 props로 전달됩니다.
유지 (Life): 리액트 컴포넌트가 브라우저의 DOM(주로 div나 li 형태)에 붙어 있는 동안, 이 함수는 메모리의 한 자리를 차지하며 클릭을 기다립니다.
소멸 (Death): 사용자가 삭제 버튼을 눌러서 goals 상태가 업데이트되고, 해당 아이템이 배열에서 빠지면?

리액트는 더 이상 그 GoalListItem을 그리지 않습니다.
그러면 그 컴포넌트가 들고 있던 props(화살표 함수 포함)를 참조하는 곳이 아무도 없게 됩니다.
자바스크립트 엔진이 "어? 이 함수는 이제 아무도 안 쓰네?"라고 판단하고 메모리에서 깨끗이 치워버립니다.
   */
  return (
    <div className="self-stretch flex-1 flex flex-col justify-start items-start gap-2.5">
      {goals.map((goal) => {
        // 클로저 : map 반복문은 순식간에 끝나버리지만, 생성된 화살표 함수들은 GoalListItem 컴포넌트가 화면에 떠 있는 동안 메모리에 계속 살아있습니다. 각 함수는 자기가 태어날 때의 goal.id를 꽉 잡고 있기 때문에, 나중에 클릭이 발생해도 엉뚱한 ID가 아닌 자기만의 ID를 정확히 서버나 부모 컴포넌트에게 전달할 수 있는 것입니다.
        return <GoalListItem goal={goal} key={goal.id} onRemoveGoal={onRemoveGoal} />
      })}
    </div>
  )
}

export default GoalList