import { useEffect, useState } from "react";
import { goalSetupSteps } from "../components/setup/configGoalSetupStep";
import GoalSetupButton from "../components/setup/ui/GoalSetupButton";
import { useNavigate } from "react-router";
import { useGoalSetupStore } from "../store/useGoalSetupStore";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { user_goals_store_api } from "../api/api";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";
import type { GoalState } from "../api/types";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

function GoalSetupLayout() {
  const navigate = useNavigate();

  const resetGoals = useGoalSetupStore((state) => state.resetGoals);
  const currentGoals = useGoalSetupStore((state) => state.goals);
  const { request: user_goals_store } = useAPIRequest<void, GoalState>(
    (params) => user_goals_store_api(params)
  );
  
  // TODO : 목표 설정이 바뀐다면 기존 목표들 초기화 필요 => 변경 전에 초기화 안내 모달
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  // 최초 1회시 목표값 리셋
  useEffect(() => {
    resetGoals();
    // 배열에 넣었을 때 [resetGoals]: "resetGoals라는 함수가 혹시라도 (메모리 주소가) 바뀌면, 리셋 로직을 다시 안전하게 실행해줘."라는 뜻입니다.
  }, [resetGoals]);

  const [stepIndex, setStepIndex] = useState(0);
  const GoalStepComponent = goalSetupSteps[stepIndex].component;
  const lastStepIndex = goalSetupSteps.length - 1;
  const next = () => setStepIndex((prev) => Math.min(prev + 1, lastStepIndex));
  const prev = () => setStepIndex((prev) => Math.max(prev - 1, 0));
  const handleBack = () => {
    if (stepIndex === 0) {
      navigate(-1);
      return;
    }

    prev();
  };
  const goHome = () => {
    navigate("/");
  };
  const submit = async () => {
    const isComplited = confirm('저장하시겠습니까?');
    if (isComplited) {
      await user_goals_store(currentGoals);
      
      resetDailyGoals();
      next();
      // goHome();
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
    <div className="mx-auto max-w-md flex h-screen min-h-screen w-full flex-col overflow-hidden">
      <header className="px-6 pb-2 pt-6">
        {lastStepIndex !== stepIndex && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="이전"
            className="flex items-center justify-center rounded-full text-[1.0rem] text-[#454545] transition hover:bg-neutral-100"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
        )}
      </header>
      <main className="min-h-0 flex flex-1 flex-col overflow-hidden px-6">
        <GoalStepComponent />
      </main>
      <div className="px-6 pb-6 pt-3">
        <GoalSetupButton buttons={buttons}/>
      </div>
    </div>
  )
}

export default GoalSetupLayout
