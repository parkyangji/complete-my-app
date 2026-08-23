import { useNavigate } from "react-router";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import HasTodayCondition from "./HasTodayCondition";
import NotTodayCondition from "./NotTodayCondition";
import TodayGoalRecord from "./TodayGoalRecord";
import { useConfirmGoalSetupMove } from "../../hooks/useConfirmGoalSetup";
import { ROUTES } from "../../constants/routes";

/**
 * 오늘의 목표 섹션을 표시하는 컴포넌트
 */
function TodayGoalSection() {
  const navigate = useNavigate();
  const confirmGoalSetupMove = useConfirmGoalSetupMove();
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  // 선택한 컨디션이 있지만 이미 성공 처리된 경우 버튼 비활성화
  // FIXME : 2026.07.11 by yang 목표 설정은 언제든 가능하지만, 성공 전까지는 오늘의 목표 초기화 안내, 이미 성공 처리된 경우 목표 재설정 시 내일부터 새로운 목표를 시작하도록 안내하도록 변경
  // const isBtnDisabled = !!selectedTodayCondition && isSuccess;

  // 목표 재설정 버튼
  const reSetupClick = async () => {
    if (!confirmGoalSetupMove()) return;
    navigate(ROUTES.SETUP);
  }

  const renderTodayGoal = () => {
    if (selectedTodayCondition) {
      return <>
        <HasTodayCondition />
        <TodayGoalRecord />
      </>;
    } else {
      return <NotTodayCondition />;
    }
  };

  return (
    <section className="app-card-ui">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          오늘의 목표
        </h2>
        {/* 서브 버튼 */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={reSetupClick}
              // disabled={isBtnDisabled}
              // className={isBtnDisabled ? "app-btn-disabled" : "app-btn"}
              className="app-btn"
            >
              목표 설정하기
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5">
        {renderTodayGoal()}
      </div>
    </section>
  );
}

export default TodayGoalSection;
