import { useEffect, useMemo, useState } from "react";
import { get_daily_goals_api, get_monthly_records_api } from "../api/api";
import type { DailyGoalsRequest, DailyGoalsSummaryResponse, DailyRecord, MonthlySuccessRecordRequest } from "../api/types";
import Header from "../components/Header";
import RecordCalendar from "../components/record/RecordCalendar";
import RecordDetail from "../components/record/RecordDetailModal";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { toLocalDateKey } from "../utils/utils";
import ModalBackground from "../components/common/ModalBackground";

function Record() {
  const [currentMonth, setCurrentMonth] = useState(() => new Date()); // 현재 조회할 달
  const [records, setRecords] = useState<DailyRecord[]>([]); // 현재 데이터
  const [selectedDate, setSelectedDate] = useState<Date>(); // 클릭 일자
  const [selectedDailyData, setSelectedDailyData] = useState<DailyGoalsSummaryResponse|null>(null);

  const { request: getMonthlySuccessRecords } = useAPIRequest<DailyRecord[], MonthlySuccessRecordRequest>(
    get_monthly_records_api
  );
  const { request: getDailyGoals } = useAPIRequest<DailyGoalsSummaryResponse, DailyGoalsRequest>(get_daily_goals_api);

  const closeDetailModal = () => {
    setSelectedDate(undefined);
    setSelectedDailyData(null);
  };

  const handleDateSelect = async (date?: Date) => {
    if (!date) return;

    // 일자 클릭시 모달이 열리기 전에 데이터를 가져온 후 모달을 띄워야 버벅거리지 않는다.
    const result = await getDailyGoals({ record_date: toLocalDateKey(date), include_streak: false });
    console.log("Record daily goals - ", result);

    if (result.success && result.content) {
      setSelectedDailyData(result.content);
      setSelectedDate(date);
    }
  };

  useEffect(() => {
    const loadRecords = async () => {
      const result = await getMonthlySuccessRecords({
        year : currentMonth.getFullYear(),
        month : currentMonth.getMonth() + 1
      });
      console.log("월별 성공 기록:", result);
      
      if (result.success && result.content) {
        setRecords(result.content);
      }
    };

    loadRecords();
  }, [currentMonth, getMonthlySuccessRecords]);

  const successDays = useMemo(() => {
    return records.map((record) => {
      const [year, month, day] = record.record_date.split("-").map(Number);
      return new Date(year, month - 1, day);
    });
  }, [records]);

  const recordMap = useMemo(() => {
    return records.reduce<Record<string, DailyRecord>>((acc, record) => {
      acc[record.record_date] = record;
      return acc;
    }, {});
  }, [records]);

  return (
    <>
      <Header title="기록 내역" />
      <section className="flex gap-7 flex-1 flex-col px-5 py-6 overflow-y-auto">
        <RecordCalendar
          selectedDate={selectedDate}
          currentMonth={currentMonth}
          successDays={successDays}
          recordMap={recordMap}
          onSelect={handleDateSelect}
          onMonthChange={setCurrentMonth}
        />

        <div className="flex items-center justify-between rounded-md bg-sub-brand px-4 py-3">
          <span className="text-[0.8rem] font-semibold text-brand">이번 달 성공한 날</span>
          <strong className="text-[1rem] text-brand">{records.length}일</strong>
        </div>

        {selectedDate && selectedDailyData && (
          <ModalBackground isOpen={true} onClose={closeDetailModal}>
            <RecordDetail
              dailyData={selectedDailyData}
              selectedDate={selectedDate}
              onClose={closeDetailModal}
            />
          </ModalBackground>
        )}
      </section>
    </>
  );
}

export default Record;
