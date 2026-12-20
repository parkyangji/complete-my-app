import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import HasTodayCondition from "./HasTodayCondition";
import NotTodayCondition from "./NotTodayCondition";
import TodayGoalRecord from "./TodayGoalRecord";
import { useConfirmGoalSetupMove } from "../../hooks/useConfirmGoalSetup";
import Skeleton from "../common/Skeleton";

interface TodayGoalSectionProps {
  isLoading: boolean;
  onRetry?: () => void;
}

/**
 * 오늘의 목표 섹션을 표시하는 컴포넌트
 */
function TodayGoalSection({ isLoading, onRetry }: TodayGoalSectionProps) {
  const confirmGoalSetupMove = useConfirmGoalSetupMove();
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  // 선택한 컨디션이 있지만 이미 성공 처리된 경우 버튼 비활성화
  // FIXME : 2026.07.11 by yang 목표 설정은 언제든 가능하지만, 성공 전까지는 오늘의 목표 초기화 안내, 이미 성공 처리된 경우 목표 재설정 시 내일부터 새로운 목표를 시작하도록 안내하도록 변경
  // const isBtnDisabled = !!selectedTodayCondition && isSuccess;

  // 목표 재설정 버튼
  const reSetupClick = async () => {
    await confirmGoalSetupMove();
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
              disabled={isLoading}
              className="app-btn disabled:opacity-60"
            >
              목표 설정하기
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5">
        {isLoading ? (
          <div role="status" className="space-y-6">
            <span className="sr-only">오늘의 목표를 불러오는 중</span>
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-3/5" />
            </div>
            <div className="space-y-4 py-3">
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        ) : onRetry ? (
          <div className="flex items-center justify-between gap-3 text-description">
            <span>오늘의 목표를 불러오지 못했어요.</span>
            <button type="button" className="shrink-0 font-semibold text-brand underline" onClick={onRetry}>
              다시 시도
            </button>
          </div>
        ) : renderTodayGoal()}
      </div>
    </section>
  );
}

export default TodayGoalSection;
