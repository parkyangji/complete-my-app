import { useCallback, useEffect, useMemo, useState } from "react";
import { DayPicker, type DayButtonProps } from "react-day-picker";
import { ko } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { get_monthly_success_records_api } from "../../api/api";
import type { DailyRecord, MonthlySuccessRecordRequest } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";

type SuccessDayButtonProps = DayButtonProps & {
  successRecordMap: Record<string, DailyRecord>;
};

const toLocalDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getMonthRequest = (date: Date): MonthlySuccessRecordRequest => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
});

const normalizeRecordDate = (recordDate: string) => {
  if (!recordDate.includes("T")) {
    return recordDate.slice(0, 10);
  }

  return toLocalDateKey(new Date(recordDate));
};

function SuccessDayButton({ successRecordMap, ...props }: SuccessDayButtonProps) {
  const { day, modifiers, className, children, ...buttonProps } = props;
  const dateKey = toLocalDateKey(day.date);
  const record = successRecordMap[dateKey];

  return (
    <button
      {...buttonProps}
      className={`${className ?? ""} relative flex h-12 w-full flex-col items-center justify-center rounded-xl text-[0.95rem] font-semibold`}
      data-success={modifiers.success || undefined}
    >
      <span>{children}</span>
      {record && (
        <span className="mt-1 rounded-full bg-[#DAFBE5] px-2 py-[0.05rem] text-[0.62rem] font-bold text-[#22A447]">
          성공
        </span>
      )}
    </button>
  );
}

function SuccessRecordCalendar() {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const getMonthlySuccessRecordsApi = useCallback((params: MonthlySuccessRecordRequest) => {
    return get_monthly_success_records_api(params);
  }, []);

  const { request: getMonthlySuccessRecords } = useAPIRequest<DailyRecord[], MonthlySuccessRecordRequest>(
    getMonthlySuccessRecordsApi
  );

  useEffect(() => {
    const loadRecords = async () => {
      const result = await getMonthlySuccessRecords(getMonthRequest(currentMonth));

      if (result.success && result.content) {
        setRecords(result.content);
      }
    };

    loadRecords();
  }, [currentMonth, getMonthlySuccessRecords]);

  const successRecordMap = useMemo(() => {
    return records.reduce<Record<string, DailyRecord>>((acc, record) => {
      acc[normalizeRecordDate(record.record_date)] = record;
      return acc;
    }, {});
  }, [records]);

  const successDays = useMemo(() => {
    return records.map((record) => {
      const [year, month, day] = normalizeRecordDate(record.record_date).split("-").map(Number);
      return new Date(year, month - 1, day);
    });
  }, [records]);

  const components = useMemo(() => ({
    DayButton: (props: DayButtonProps) => (
      <SuccessDayButton {...props} successRecordMap={successRecordMap} />
    ),
  }), [successRecordMap]);

  return (
    <div className="rounded-lg border border-[#eceef4] bg-white p-4 shadow-sm">
      <DayPicker
        locale={ko}
        mode="single"
        month={currentMonth}
        onMonthChange={setCurrentMonth}
        fixedWeeks
        showOutsideDays
        modifiers={{ success: successDays }}
        components={components}
        className="record-calendar"
        classNames={{
          month_caption: "mb-4 flex items-center justify-center",
          caption_label: "text-[1.05rem] font-bold text-[#7B5CD6]",
          nav: "absolute left-4 right-4 top-4 flex items-center justify-between",
          button_previous: "flex h-8 w-8 items-center justify-center rounded-full text-[#7B5CD6] hover:bg-[#F1EDFF]",
          button_next: "flex h-8 w-8 items-center justify-center rounded-full text-[#7B5CD6] hover:bg-[#F1EDFF]",
          weekdays: "grid grid-cols-7 border-b border-[#f0f0f0] pb-2 text-center",
          weekday: "text-[0.75rem] font-bold text-[#9A9A9A]",
          week: "grid grid-cols-7",
          day: "min-h-14 p-1 text-center text-[#5E5E5E]",
          outside: "text-[#D0D0D0]",
          today: "text-[#7B5CD6]",
          selected: "text-[#080808]",
        }}
      />
      <div className="mt-4 flex items-center justify-between rounded-md bg-[#F6F3FF] px-4 py-3">
        <span className="text-[0.8rem] font-semibold text-[#6E5CA8]">이번 달 성공한 날</span>
        <strong className="text-[1rem] text-[#7B5CD6]">{records.length}일</strong>
      </div>
    </div>
  );
}

export default SuccessRecordCalendar;
