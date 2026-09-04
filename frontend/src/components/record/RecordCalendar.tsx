import { useMemo } from "react";
import { DayPicker, type DayButtonProps } from "react-day-picker";
import { ko } from "react-day-picker/locale";
import "react-day-picker/style.css";
import type { DailyRecord } from "../../api/types";
import CalendarDayButton from "./CalendarDayButton";

interface RecordCalendarProps {
  selectedDate?: Date;
  currentMonth: Date;
  successDays: Date[];
  recordMap: Record<string, DailyRecord>;
  onSelect: (date?: Date) => void;
  onMonthChange: (month: Date) => void;
}

function RecordCalendar({
  selectedDate,
  currentMonth,
  successDays,
  recordMap,
  onSelect,
  onMonthChange,
}: RecordCalendarProps) {
  const components = useMemo(() => ({
    DayButton: (props: DayButtonProps) => (
      <CalendarDayButton {...props} successRecordMap={recordMap} />
    ),
  }), [recordMap]);

  return (
    <DayPicker
      locale={ko}
      mode="single"
      disabled={{ after: new Date() }}
      selected={selectedDate}
      onSelect={onSelect}
      month={currentMonth}
      onMonthChange={onMonthChange}
      fixedWeeks
      showOutsideDays
      modifiers={{ success: successDays }}
      components={components}
      className="record-calendar flex justify-center"
      classNames={{
        month_caption: "mb-5 flex items-center justify-center",
        caption_label: "text-[1.05rem] font-bold text-brand",
        
        nav: "absolute left-4 right-4 flex items-center justify-between",
        button_previous: "flex items-center justify-center rounded-full text-brand hover:bg-[#F1EDFF]",
        button_next: "flex items-center justify-center rounded-full text-brand hover:bg-[#F1EDFF]",

        months: "w-full",
        month: "w-full",
        month_grid: "w-full",

        weekdays: "grid grid-cols-7 border-b border-[#f0f0f0] pb-2 text-center",
        weekday: "text-[0.75rem] font-bold text-[#9A9A9A]",
        week: "grid grid-cols-7",

        day: "p-1 text-center text-[#5E5E5E]",
        outside: "text-[#D0D0D0]",
        today: "text-brand",
        selected: "",
      }}
    />
  );
}

export default RecordCalendar;
