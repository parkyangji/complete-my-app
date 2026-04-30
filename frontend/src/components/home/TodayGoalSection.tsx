import { Link } from "react-router";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import HasTodayCondition from "./HasTodayCondition";
import NotTodayCondition from "./NotTodayCondition";
import TodayGoalRecord from "./TodayGoalRecord";

function TodayGoalSection() {
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);

  return (
    <section className="rounded-[15px] bg-white px-5 py-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[1.3rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          오늘의 목표
        </h2>
        {/* 서브 버튼 */}
        {selectedTodayCondition && (
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={isSuccess}
                className={`rounded-[10px] px-3 py-2 text-[0.75rem] font-bold tracking-[-0.03em] ${
                  isSuccess ? "bg-[#f1f1f1] text-[#a9a9a9]" : "bg-[#dfe8ff] text-[#1d62f0]"
                }`}
              >
                조기 마감하기
              </button>
              {isSuccess ? (
                <span className="rounded-[10px] bg-[#f1f1f1] px-3 py-2 text-[0.75rem] font-bold tracking-[-0.03em] text-[#a9a9a9]">
                  목표 재설정
                </span>
              ) : (
                <Link
                  to="/setup"
                  className="rounded-[10px] bg-[#dfe8ff] px-3 py-2 text-[0.75rem] font-bold tracking-[-0.03em] text-[#1d62f0]"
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
