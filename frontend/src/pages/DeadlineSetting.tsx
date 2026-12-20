import { useState } from "react";
import Header from "../components/Header"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb } from "@fortawesome/free-regular-svg-icons";
import { useMypageSummaryStore } from "../store/useMypageSummaryStore";
import { set_user_day_ends_at_api } from "../api/api";
import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { useModalStore } from "../store/useModalStore";

import { getMobileToken } from "../utils/auth/mobileTokenStorage";
import { syncDailyWidget } from "../utils/widget/dailyWidget";

const DEADLINE_TIME_OPTIONS = [
  { value: "00:00:00", label: "AM 12:00", descriptionLabel: "새벽 12:00", hour: 12, minute: 0 },
  { value: "01:00:00", label: "AM 1:00", descriptionLabel: "새벽 1:00", hour: 1, minute: 0 },
  { value: "02:00:00", label: "AM 2:00", descriptionLabel: "새벽 2:00", hour: 2, minute: 0 },
  { value: "03:00:00", label: "AM 3:00", descriptionLabel: "새벽 3:00", hour: 3, minute: 0 },
];

function DeadlineSetting() {
  const { request: set_user_day_ends_at } = useAPIRequest(set_user_day_ends_at_api, true);
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals).selected_today_condition;
  const dayEndsAt = useMypageSummaryStore((state) => state.getDayEndsAt());
  const setDayEndsAt = useMypageSummaryStore((state) => state.setDayEndsAt);
  const confirmModal = useModalStore((state) => state.confirmModal);
  const savedDeadlineTime = DEADLINE_TIME_OPTIONS.find((timeOption) => timeOption.value === dayEndsAt);
  if (!savedDeadlineTime) {
    throw new Error(`지원하지 않는 하루 마감 시간입니다: dayEndsAt = ${dayEndsAt} savedDeadlineTime = ${savedDeadlineTime}`);
  }

  const [selectedTime, setSelectedTime] = useState(savedDeadlineTime);
  const handleSave = async () => {
    console.log("handleSave - selectedTime.value:", selectedTime.value, "savedDeadlineTime.value:", savedDeadlineTime.value, selectedTodayCondition);
    if (selectedTodayCondition) {
      const isConfirmed = await confirmModal({
        title: '현재 진행중인 목표가 있습니다.',
        message: '하루 마감 시간 변경은 오늘이 아닌 내일부터 적용됩니다. 계속 진행하시겠습니까?',
      });
      if (!isConfirmed) {
        return;
      }
    }

    const result = await set_user_day_ends_at({ day_ends_at: selectedTime.value });
    if (result.success) {
      setDayEndsAt(selectedTime.value);
      void syncDailyWidget(getMobileToken);
    }
  };

  return (
    <>
      <Header title="하루 마감 시간 설정" />
      <section className="flex flex-1 flex-col gap-5 overflow-y-auto bg-grey-bg px-5 pb-6 pt-7">
        <div className="text-[0.95rem] leading-[1.55] tracking-[-0.03em] text-grey-dark">
          <p>하루가 끝나는 시간을 설정하세요.</p>
          <p>설정한 시간이 지나면 새로운 하루가 시작됩니다.</p>
        </div>

        <div className="mt-4 rounded-card bg-white px-5 py-7 text-center">
          <p className="mb-4 text-description font-medium tracking-[-0.03em] text-grey">
            현재 마감 시간
          </p>
          <p className="flex items-baseline justify-center gap-3 tracking-[-0.03em]">
            <span className="text-[2rem] font-extrabold text-brand">
              {savedDeadlineTime.label}
            </span>
          </p>
        </div>

        <div className="mt-2">
          <h2 className="mb-4 text-sub-title font-bold tracking-[-0.03em] text-[#080808]">
            시간 선택
          </h2>

          <div className="rounded-card bg-white px-5 pb-6 pt-8">
            <fieldset className="grid grid-cols-2 gap-3">
              <legend className="sr-only">하루 마감 시간 선택</legend>
              {DEADLINE_TIME_OPTIONS.map((timeOption) => {
                const isSelected = selectedTime.value === timeOption.value;

                return (
                  <label
                    key={timeOption.value}
                    className={`flex h-14 cursor-pointer items-center justify-between rounded-[14px] border px-4 tracking-[-0.03em] transition-colors ${
                      isSelected
                        ? "border-brand bg-[#f4f8ff] text-brand"
                        : "border-[#e7e7e7] bg-white text-[#080808]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deadlineTime"
                      value={timeOption.value}
                      checked={isSelected}
                      onChange={() => setSelectedTime(timeOption)}
                      className="sr-only"
                    />
                    <span className="text-[1.05rem] font-bold">{timeOption.label}</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        isSelected ? "border-brand bg-brand" : "border-[#d7d7d7]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full bg-white ${
                          isSelected ? "block" : "hidden"
                        }`}
                      />
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <div className="mt-5 flex gap-4 rounded-[14px] bg-[#f4f8ff] px-4 py-5">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sub-brand text-brand"
              >
                <FontAwesomeIcon icon={faLightbulb} className="text-[1.1rem]" />
              </div>
              <div className="space-y-1 tracking-[-0.03em]">
                <h3 className="text-body font-bold text-[#080808]">
                  하루 마감 시간이란?
                </h3>
                <p className="text-small leading-[1.65] text-grey-dark">
                  설정한 시간이 지나면 새로운 하루가 시작돼요.
                  <br />
                  예를 들어 <strong className="font-bold text-brand">{selectedTime.label}</strong>으로 설정하면,
                  <br />
                  오늘의 목표는 <strong className="font-bold text-brand">{selectedTime.descriptionLabel}</strong>까지 달성할 수 있어요.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={handleSave}
            className="app-submit-btn app-submit-btn-brand"
          >
            저장
          </button>
        </div>

        
      </section>
    </>
  )
}

export default DeadlineSetting
