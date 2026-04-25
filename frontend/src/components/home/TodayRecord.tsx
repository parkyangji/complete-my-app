import { useEffect } from "react";
import { get_daily_goals_api } from "../../api/api";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";
import NotTodayCondition from "./NotTodayCondition"
import HasTodayCondition from "./HasTodayCondition";
import TodayGoalRecord from "./TodayGoalRecord";
import type { DailyGoalsSummaryResponse } from "../../api/types";
import { Link } from "react-router";

function TodayRecord() {
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);

  const setSelectedTodayCondition = useDailyRecordGoalsStore((state) => state.setSelectedTodayCondition);
  const setDailyRecord = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setUserGoals = useDailyRecordGoalsStore((state) => state.setUserGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);
  const resetDailyGoals = useDailyRecordGoalsStore((state) => state.resetDailyGoals);

  const { request: get_daily_goals } = useAPIRequest<DailyGoalsSummaryResponse, void>(() => get_daily_goals_api());

  useEffect(()=>{
    const loadData = async () => {
      const result = await get_daily_goals();
      console.log(result)
      if (!result.content) return;
      setSelectedTodayCondition(result.content.selected_today_condition);
      setIsSuccess(result.content.is_success);

      if (result.content.selected_today_condition) {
        setDailyRecord(result.content.daily_record_goals);
        setUserGoals(result.content.user_goals);
      } else {
        resetDailyGoals();
      }
    };
    loadData();
  }, []);

  return (
    <div className="flex-1 bg-[#f6f6f4] px-5 pb-5 pt-5">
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
          </div>)}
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

      <section className="mt-5 rounded-[15px] bg-white px-5 py-5">
        <h2 className="text-[1.3rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          완벽주의 점검
        </h2>
        <p className="mt-3 text-[0.85rem] leading-normal text-[#b1b1b1]">
          나의 완벽주의 성향은 어느 정도 일까요?
        </p>

        <div className="mt-5 flex items-center gap-4">
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#dedede]">
            <div className="h-full w-[72%] rounded-full bg-[#356ff6]" />
          </div>
          <span className="text-[1rem] font-bold text-[#080808]">72%</span>
        </div>

        <p className="mt-3 text-[0.95rem] font-semibold leading-normal text-[#080808]">
          {isSuccess ? "오늘도 충분히 잘 해내고 있어요!" : "어느정도 스트레스를 받아요!"}
        </p>
      </section>
    </div>
  )
}

export default TodayRecord
