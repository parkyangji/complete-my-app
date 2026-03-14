import { useState } from "react";
import { goalSetupSteps } from "../components/setup/GoalSetupStep";
import GoalSetupButton from "../components/setup/GoalSetupButton";
import { useNavigate } from "react-router";

function GoalSetupLayout() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);

  const GoalStepComponent = goalSetupSteps[stepIndex].component;

  const next = () => setStepIndex((prev) => Math.min(prev + 1, goalSetupSteps.length - 1));
  const prev = () => setStepIndex((prev) => Math.max(prev - 1, 0));
  const goHome = () => {
    navigate("/");
    console.log('홈으로 이동');
  };

  const getButtonHandler = (action: string) => {
    if (action === 'prev') return prev;
    if (action === 'next') return next;
    return goHome;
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