import { useEffect, useMemo, useState } from "react";
import { get_daily_goals_api, get_monthly_records_api } from "../api/api";
import type { DailyGoalsRequest, DailyGoalsSummaryResponse, DailyRecord, MonthlySuccessRecordRequest } from "../api/types";
import Header from "../components/Header";
import RecordCalendar from "../components/record/RecordCalendar";
import RecordDetail from "../components/record/RecordDetailModal";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { toLocalDateKey } from "../utils/utils";
import ModalBackground from "../components/common/ModalBackground";
import Skeleton from "../components/common/Skeleton";

const emptyRecords: DailyRecord[] = [];

interface MonthlyRecordsResult {
  month: Date;
  records: DailyRecord[] | null;
}

/** 월별 기록과 일별 상세 정보를 표시하고 조회 상태를 관리한다. */
function Record() {
  const [currentMonth, setCurrentMonth] = useState(() => new Date()); // 현재 조회할 달
  const [monthlyResult, setMonthlyResult] = useState<MonthlyRecordsResult>();
  const [retryCount, setRetryCount] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date>(); // 클릭 일자
  const [selectedDailyData, setSelectedDailyData] = useState<DailyGoalsSummaryResponse|null>(null);

  const { request: getMonthlySuccessRecords } = useAPIRequest<DailyRecord[], MonthlySuccessRecordRequest>(
    get_monthly_records_api, false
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
    let cancelled = false;

    /** 월별 기록을 조회하고 실패 시 민감정보 없이 고정 문구만 기록한다. */
    const loadRecords = async () => {
      let records: DailyRecord[] | null = null;
      try {
        const result = await getMonthlySuccessRecords({
          year: currentMonth.getFullYear(),
          month: currentMonth.getMonth() + 1,
        });
        if (result.success && result.content) {
          records = result.content;
        }
      } catch {
        if (!cancelled) console.error("월별 기록을 불러오지 못했습니다.");
      }

      if (!cancelled) setMonthlyResult({ month: currentMonth, records });
    };

    void loadRecords();
    return () => {
      cancelled = true;
    };
  }, [currentMonth, getMonthlySuccessRecords, retryCount]);

  const currentResult = monthlyResult?.month === currentMonth ? monthlyResult : undefined;
  const isMonthlyLoading = currentResult === undefined;
  const records = currentResult?.records ?? emptyRecords;

  const retryMonthlyRecords = () => {
    setMonthlyResult(undefined);
    setRetryCount((count) => count + 1);
  };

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

        <div className="flex min-h-12 items-center justify-between gap-2 rounded-md bg-sub-brand px-4 py-3" role="status">
          <span className="text-[0.8rem] font-semibold text-brand">이번 달 성공한 날</span>
          {isMonthlyLoading ? (
            <>
              <span className="sr-only">월별 기록을 불러오는 중</span>
              <Skeleton className="h-4 w-9" />
            </>
          ) : currentResult.records === null ? (
            <div className="flex flex-wrap items-center justify-end gap-x-2 text-small text-brand">
              <span>불러오지 못했어요</span>
              <button type="button" className="font-semibold underline" onClick={retryMonthlyRecords}>
                다시 시도
              </button>
            </div>
          ) : (
            <strong className="text-[1rem] text-brand">{records.length}일</strong>
          )}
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
