import { Link } from "react-router";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import HasTodayCondition from "./HasTodayCondition";
import NotTodayCondition from "./NotTodayCondition";
import TodayGoalRecord from "./TodayGoalRecord";

function TodayGoalSection() {
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);

  return (
    <section className="app-card-ui">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          오늘의 목표
        </h2>
        {/* 서브 버튼 */}
        {selectedTodayCondition && (
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={isSuccess}
                className={isSuccess ? "app-btn-disabled" : "app-btn"}
              >
                조기 마감하기
              </button>
              {isSuccess ? (
                <span className="app-btn-disabled">
                  목표 재설정
                </span>
              ) : (
                <Link
                  to="/setup"
                  className="app-btn"
                >
                  목표 재설정
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5">
        {selectedTodayCondition ? (
          <>
            <HasTodayCondition />
            <TodayGoalRecord />
          </>
        ) : (
          <NotTodayCondition />
        )}
      </div>
    </section>
  );
}

export default TodayGoalSection;
