import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";

function HasTodayCondition() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const korDate = formatter.format(new Date());

  // const getDailyGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals);
  // const selected_condition_type = getDailyGoals.selected_today_condition;
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);

  return (
    <div className="w-80 inline-flex flex-col justify-start items-center gap-7">
      <div className="self-stretch text-center justify-start text-black text-2xl font-semibold font-['Inter']">오늘의 컨디션은?</div>
      <div className="size- flex flex-col justify-start items-start gap-5">
        <div data-condition={selectedTodayCondition} className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">{selectedTodayCondition?.toUpperCase()}</div>
        </div>
      </div>
      <div className="text-center justify-start text-black font-['Inter']">{korDate}</div>
    </div>
  )
}

export default HasTodayCondition