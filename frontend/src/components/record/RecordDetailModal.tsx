import { useMemo } from "react";
import type { DailyGoalsSummaryResponse } from "../../api/types";
import { formatGoalLevelLabel, toLocalDateKey } from "../../utils/utils";
import GoalSuccessCheckbox from "../common/GoalSuccessCheckbox";

interface RecordDetailModalProps {
  dailyData: DailyGoalsSummaryResponse;
  selectedDate: Date;
  onClose: () => void;
};

function RecordDetailModal({ dailyData, selectedDate, onClose }: RecordDetailModalProps) {
  const selectedDateLabel = toLocalDateKey(selectedDate);

  const completedGoalTitleSet = useMemo(() => {
    return new Set(dailyData.daily_record_goals.map((goal) => goal.goal_title_snapshot));
  }, [dailyData]);

  return (
    <div
      className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="날짜 상세"
      onClick={onClose}
    >
      <div className="flex max-h-[calc(100%-2rem)] w-full max-w-sm flex-col" onClick={(event) => event.stopPropagation()}>
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-white px-3 py-1 text-[0.8rem] font-bold text-[#4A4A4A] shadow-sm"
          >
            닫기
          </button>
        </div>

        <section className="mt-4 min-h-0 overflow-y-auto rounded-lg border border-[#eceef4] bg-white px-4 py-4 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[0.95rem] font-bold text-[#2F2F2F]">날짜 상세</h3>
          </div>

          <div className="space-y-3">

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md bg-[#F8F8FB] px-4 py-3">
                <p className="text-[0.72rem] font-bold text-[#9A9A9A]">일자</p>
                <p className="mt-1 text-[0.88rem] font-semibold text-[#4A4A4A]">
                  {selectedDateLabel ? <span className="rounded-full bg-sub-brand px-3 py-1 text-small font-bold text-brand">
                  {selectedDateLabel}
                </span> : '-'}
                </p>
              </div>

              <div className="rounded-md bg-[#F8F8FB] px-4 py-3">
                <p className="text-[0.72rem] font-bold text-[#9A9A9A]">성공 여부</p>
                <p className="mt-1 text-[0.88rem] font-semibold text-[#4A4A4A]">
                  {dailyData.is_success ? <span className="mt-1 rounded-full bg-[#DAFBE5] px-2 py-[0.05rem] text-[0.62rem] font-bold text-[#22A447]">
                    성공
                  </span> : '-'}
                </p>
              </div>
            </div>

            <div className="rounded-md bg-[#F8F8FB] px-4 py-3">
              <p className="text-[0.72rem] font-bold text-[#9A9A9A]">선택한 컨디션</p>
              <p className="mt-1 text-[0.88rem] font-semibold text-[#4A4A4A]">
                {dailyData.selected_today_condition ? formatGoalLevelLabel(dailyData.selected_today_condition) : '선택한 컨디션이 없습니다.'}
              </p>
            </div>

            <div className="rounded-md bg-[#F8F8FB] px-4 py-3">
              <p className="text-[0.72rem] font-bold text-[#9A9A9A]">해낸 일</p>
              {dailyData.user_goals.length ? (
                <ul className="mt-3 space-y-2">
                  {dailyData.user_goals.map((goal, index) => {
                    const isSuccess = completedGoalTitleSet.has(goal.goal_title);

                    return (
                      <li
                        key={`${goal.goal_title}_${index}`}
                        className="flex min-h-7 items-center gap-3 text-[0.88rem] font-semibold leading-relaxed text-[#4A4A4A]"
                      >
                        <GoalSuccessCheckbox isSuccess={isSuccess} goal_title={goal.goal_title} />
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="mt-1 text-[0.88rem] font-semibold text-[#4A4A4A]">-</p>}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default RecordDetailModal;
