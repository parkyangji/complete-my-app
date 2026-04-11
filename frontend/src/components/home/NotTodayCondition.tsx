import { set_daily_condition_api } from "../../api/api";
import type { ConditionParams } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore, type UserGoal } from "../../store/useDailyRecordGoalStore";
import type { GoalLevel } from "../../store/useGoalSetupStore";

function NotTodayCondition() {
  const setUserGoals = useDailyRecordGoalsStore((state) => state.setUserGoals);
  const setSelectedTodayCondition = useDailyRecordGoalsStore((state) => state.setSelectedTodayCondition);

  const { request: set_daily_condition } = useAPIRequest<UserGoal[], ConditionParams>(
    (params) => set_daily_condition_api(params)
  );

  const formatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const korDate = formatter.format(new Date());

  const conditionClick = async (e : React.MouseEvent) => {
    e.preventDefault();
    const target = e.currentTarget as HTMLElement;
    const condition_type = target.dataset.condition as GoalLevel;
    const result = await set_daily_condition({condition_type});
    console.log("conditionClick - ", result);
    if (result.content) {
      setSelectedTodayCondition(condition_type);
      setUserGoals(result.content);
    }
  }

  return (<>
    <div className="w-80 inline-flex flex-col justify-start items-center gap-11">
      <div className="text-center justify-start text-black font-['Inter']">{korDate}</div>
      <div className="self-stretch text-center justify-start text-black text-2xl font-semibold font-['Inter']">오늘의 컨디션은?</div>
      <div className="self-stretch px-5 flex flex-col justify-center items-center gap-2.5">
        <div className="justify-start text-grey text-base font-normal font-['Inter']">컨디션은 언제든지 변경할 수 있어요!</div>
      </div>
      <div className="size- flex flex-col justify-start items-start gap-5">
        <div onClick={conditionClick} data-condition="low" className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">LOW</div>
        </div>
        <div onClick={conditionClick} data-condition="mid" className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">MID</div>
        </div>
        <div onClick={conditionClick} data-condition="high" className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">HIGH</div>
        </div>
      </div>
    </div>
    <div className="w-80 inline-flex flex-col justify-start items-center gap-12">
      {/* <div className="self-stretch text-center justify-start text-black text-xl font-medium font-['Inter']">현재 기록</div> */}
      <div className="self-stretch px-5 flex flex-col justify-center items-center gap-2.5">
        <div className="justify-start text-grey text-base font-normal font-['Inter']">아직 오늘의 컨디션을 선택하지 않으셨어요!</div>
      </div>
    </div>
  </>)
}

export default NotTodayCondition