import { useEffect, useState } from "react";
import { goalSetupSteps } from "../components/setup/configGoalSetupStep";
import GoalSetupButton from "../components/setup/ui/GoalSetupButton";
import { useNavigate } from "react-router";
import { useGoalSetupStore, type GoalState } from "../store/useGoalSetupStore";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { user_goals_store_api } from "../api/api";

function GoalSetupLayout() {
  const navigate = useNavigate();
  const resetGoals = useGoalSetupStore((state) => state.resetGoals);
  const currentGoals = useGoalSetupStore((state) => state.goals);
  const { request: user_goals_store } = useAPIRequest<void, GoalState>(
    (params) => user_goals_store_api(params)
  );

  // 최초 1회시 목표값 리셋
  useEffect(() => {
    resetGoals();
    // 배열에 넣었을 때 [resetGoals]: "resetGoals라는 함수가 혹시라도 (메모리 주소가) 바뀌면, 리셋 로직을 다시 안전하게 실행해줘."라는 뜻입니다.
  }, [resetGoals]);

  const [stepIndex, setStepIndex] = useState(0);
  const GoalStepComponent = goalSetupSteps[stepIndex].component;
  const next = () => setStepIndex((prev) => Math.min(prev + 1, goalSetupSteps.length - 1));
  const prev = () => setStepIndex((prev) => Math.max(prev - 1, 0));
  const goHome = () => {
    navigate("/");
  };
  const submit = async () => {
    console.log("GoalSetupLayout - " , currentGoals);

    if (confirm('저장하시겠습니까?')) {
      // ajax --> 서버 저장
      await user_goals_store(currentGoals);
      goHome();
    }
  };

  const getButtonHandler = (action: string) => {
    if (action === 'prev') return prev;
    if (action === 'next') return next;
    if (action === 'home') return goHome;
    return submit;
  };

  const buttons = goalSetupSteps[stepIndex].buttons.map((button) => ({
    ...button,
    onClick: getButtonHandler(button.action),
  }));

  return (
    <div className='flex flex-col w-full max-w-sm mx-auto min-h-screen'>
      {/* 컨텐츠 */}
      <main className='flex-1 flex items-center justify-center'>
        <GoalStepComponent />
      </main>
      {/* 버튼 */}
        <GoalSetupButton buttons={buttons}/>
    </div>
  )
}

export default GoalSetupLayout