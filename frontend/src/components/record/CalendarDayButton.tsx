import type { DayButtonProps } from "react-day-picker";
import type { DailyRecord } from "../../api/types";
import { toLocalDateKey } from "../../utils/utils";

interface SuccessDayButtonProps extends DayButtonProps {
  successRecordMap: Record<string, DailyRecord>;
}

function CalendarDayButton({ successRecordMap, ...props }: SuccessDayButtonProps) {
  const { day, modifiers, className, children, ...buttonProps } = props;
  const dateKey = toLocalDateKey(day.date);
  const record = successRecordMap[dateKey];

  return (
    <button
      {...buttonProps}
      className={`${className ?? ""} relative flex w-full flex-col items-center justify-start! rounded-xl text-body font-semibold`}
      data-success={modifiers.success || undefined}
    >
      <span>{children}</span>
      <span className="mt-1 flex h-4 items-center">
        {record && (
          <span className="rounded-full bg-[#DAFBE5] px-2 py-[0.05rem] text-[0.62rem] font-bold text-[#22A447]">
            성공
          </span>
        )}
      </span>
    </button>
  );
}
export default CalendarDayButton
