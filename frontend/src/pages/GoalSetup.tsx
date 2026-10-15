import { useEffect, useState } from "react";
import { goalSetupSteps, toGoalState } from "../components/setup/configGoalSetupStep";
import GoalSetupButton from "../components/setup/ui/GoalSetupButton";
import { useNavigate } from "react-router";
import { useGoalSetupStore } from "../store/useGoalSetupStore";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { get_all_user_goals_api, user_goals_store_api } from "../api/api";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";
import type { GoalState, UserGoal } from "../api/types";
import Header from "../components/Header";
import { ROUTES } from "../constants/routes";
import { useModalStore } from "../store/useModalStore";

function GoalSetupLayout() {
  const navigate = useNavigate();

  const resetGoals = useGoalSetupStore((state) => state.resetGoals);
  const setGoals = useGoalSetupStore((state) => state.setGoals);
  const currentGoals = useGoalSetupStore((state) => state.goals);
  const isEmptyGoals = useGoalSetupStore((state) => state.isEmptyGoals);
  const { request: user_goals_store } = useAPIRequest<void, GoalState>(
    user_goals_store_api
  );
  const { request: get_all_user_goals } = useAPIRequest<UserGoal[], void>(
    get_all_user_goals_api
  );
  
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);

  const confirmModal = useModalStore((state) => state.confirmModal);

  // 최초 1회시 목표값 리셋
  useEffect(() => {
    resetGoals();
    // 배열에 넣었을 때 [resetGoals]: "resetGoals라는 함수가 혹시라도 (메모리 주소가) 바뀌면, 리셋 로직을 다시 안전하게 실행해줘."라는 뜻입니다.
    const allUserGoals = async () => {
      const result = await get_all_user_goals();
      console.log(result);
      if (!result.content) return;
      setGoals(toGoalState(result.content));
    }
    allUserGoals();

  }, [resetGoals]);

  const [stepIndex, setStepIndex] = useState(0);
  const GoalStepComponent = goalSetupSteps[stepIndex].component;
  const lastStepIndex = goalSetupSteps.length - 1;
  const next = async () => {
    if (stepIndex === 0 && !isEmptyGoals()) {
      // FIXME : 모달을 띄운 후 '취소' 버튼을 누르면 그대로 유지, '확인' 버튼을 누르면 다음 단계로 이동
      // const isConfirmed = confirm("기존 목표가 있습니다. 수정하시려면 확인 버튼을 눌러주세요.");
      const isConfirmed = await confirmModal({
        title: '기존 목표가 있습니다.',
        message: '수정하시려면 확인 버튼을 눌러주세요.',
      });
      if (!isConfirmed) {
        return;
      }
    }

    setStepIndex((prev) => Math.min(prev + 1, lastStepIndex))
  };
  const prev = () => setStepIndex((prev) => Math.max(prev - 1, 0));
  const handleBack = () => {
    if (stepIndex === 0) {
      navigate(-1);
      return;
    }

    prev();
  };

  // 버튼 이벤트
  const goHome = () => {
    navigate(ROUTES.HOME);
  };
  const submit = async () => {
    // const isComplited = confirm('저장하시겠습니까?');
    const isComplited = await confirmModal({
        title: '저장하시겠습니까?',
    });
    if (isComplited) {
      // TODO : 기존 목표와 바꾼 것이 없는지 체크 후 바뀐 것이 없으면 alert('바뀐 것이 없습니다.') 후 return
      await user_goals_store(currentGoals);
      
      if (!isSuccess) {
        resetDailyGoals();
      }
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
    <div className="mx-auto flex h-dvh min-h-0 w-full max-w-md flex-col overflow-hidden">
      <Header title="목표 설정" isButtonVisible={lastStepIndex !== stepIndex} onBackClick={handleBack} />
      <div className="min-h-0 flex flex-1 flex-col overflow-hidden px-6">
        <GoalStepComponent />
      </div>
      <div className="px-6 pb-6 pt-3">
        <GoalSetupButton buttons={buttons}/>
      </div>
    </div>
  )
}

export default GoalSetupLayout
