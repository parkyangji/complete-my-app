import { set_daily_goal_record_api } from "../../api/api";
import type { setDailyGoalSummaryResponse, UserGoalRequest } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useDailyRecordGoalsStore} from "../../store/useDailyRecordGoalStore";
import { createUniqueKey } from "../../utils/utils";

function TodayGoalRecord() {
  // const getDailyGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals);

  const setDailyRecordGoals = useDailyRecordGoalsStore((state) => state.setDailyRecordGoals);
  const setIsSuccess = useDailyRecordGoalsStore((state) => state.setIsSuccess);

  const { request : set_daily_goal_record } = useAPIRequest<setDailyGoalSummaryResponse, UserGoalRequest>(
    (param) => set_daily_goal_record_api(param)
  ); 

  // const selected_condition_type = getDailyGoals.selected_today_condition?.toUpperCase() ?? null;
  const selectedTodayCondition = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.selected_today_condition);
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);
  // const userGoals = getDailyGoals.user_goals;
  const userGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.user_goals);
  // const dailyRecordGoals = getDailyGoals.daily_record_goals;
  const dailyRecordGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.daily_record_goals);
  const successGoalSet = new Set(dailyRecordGoals.map(record => record.goal_title_snapshot));

  const todayGoalsCount = userGoals.length;
  const successGoalsCount = dailyRecordGoals.length;
  const successPercentage = todayGoalsCount > 0 ? Math.round((successGoalsCount / todayGoalsCount) * 100) : 0;

  const onGoalItemClick = async (event: React.MouseEvent) => {
    event.preventDefault();

    const target = event.currentTarget;
    const goalInput = target.querySelector('input');
    const goalTitle = target.querySelector('.todayGoalItemTitle');
    // console.log("onGoalItemClick - goalInput ", goalInput);

    if (goalInput && goalInput.checked) { // defaultChecked : 리액트 상태와 상관없이 사용자가 클릭하는 대로 체크가 되었다가 풀렸다가 합니다.
      return alert('이미 성공 처리된 항목 입니다.');
    }

    if (goalTitle && goalInput && selectedTodayCondition) {
      // ajax 성공 처리
      const param = {
        condition_type : selectedTodayCondition,
        goal_title : goalTitle.textContent,
      }
      const result = await set_daily_goal_record(param);
      console.log("onGoalItemClick - ", result);
      if (result.content) {
        setIsSuccess(result.content.is_success);
        setDailyRecordGoals(result.content.daily_record_goals); // 오늘 달성 목표 갱신
      }
    }
  }

  return (<div className="w-80 inline-flex flex-col justify-start items-center">
    <div className="self-stretch h-0 outline outline-1 outline-offset-[-0.50px] outline-gray-200"></div>
    {/* 오늘의 성공 조건 */}
    <div className="self-stretch py-5 inline-flex flex-col justify-start items-start gap-2.5">
      <div className="w-80 inline-flex justify-between items-start">
        <div className="justify-start text-black text-base font-medium font-['Inter']">오늘의 성공 조건</div>
        <div className="justify-start text-black text-base font-medium font-['Inter']">{successGoalsCount}/{todayGoalsCount}</div>
      </div>
      <div className="w-80 flex flex-col justify-start items-start">
        <div className="self-stretch justify-start text-black text-base font-medium font-['Inter']">{selectedTodayCondition} 목표 {todayGoalsCount}개 중 {successGoalsCount}개 완료</div>
        {/* <div className="self-stretch inline-flex justify-between items-center gap-3">
          <div className="w-72 h-2.5 bg-neutral-200 rounded-full" />
          <div className="justify-start text-black text-2xl font-medium font-['Inter']">0%</div>
        </div> */}
        <div className="self-stretch inline-flex justify-between items-center gap-3">
          {/* 바깥쪽 회색 바 (배경) */}
          <div className="w-72 h-2.5 bg-neutral-200 rounded-full overflow-hidden">
            {/* 안쪽 파란색 바 (진행도) */}
            <div 
              className="h-full bg-blue-500 transition-all duration-500 ease-out rounded-full"
              style={{ width: `${successPercentage}%` }}
            />
          </div>
          
          {/* 퍼센트 텍스트 */}
          <div className="justify-start text-black text-2xl font-medium font-['Inter'] w-16 text-right">
            {successPercentage}%
          </div>
        </div>
      </div>
    </div>
    <div className="self-stretch h-0 outline outline-1 outline-offset-[-0.50px] outline-gray-200"></div>
    {/* 컨디션 목표 */}
    <div className="self-stretch py-5 inline-flex flex-col justify-start items-start gap-2.5">
      <div className="w-80 inline-flex justify-start items-start">
        <div className="justify-start text-black text-base font-medium font-['Inter']">{selectedTodayCondition} 목표</div>
      </div>
      <div className="size- flex flex-col justify-start items-start gap-2.5">
          {userGoals && userGoals.map((goal, index) => {
            const uniqueKey = createUniqueKey(goal.goal_title, index);
            const isSuccess = successGoalSet.has(goal.goal_title);

            return (<div onClick={onGoalItemClick} key={uniqueKey} className="todayGoalItem w-80 inline-flex justify-start items-start gap-2.5">
              <div className="dark:bg-black/10">
                  <div className={`todayGoalItemTitle flex gap-2 justify-start text-xl font-medium font-['Inter'] 
                                    ${isSuccess ? 'text-gray-400 line-through' : 'text-black'}`}>
                    <label className="text-white align-middle">
                      <input checked={isSuccess} readOnly className="pointer-events-none dark:border-white-400/20 dark:scale-100 transition-all duration-500 ease-in-out dark:hover:scale-110 dark:checked:scale-100 w-4 h-4" type="checkbox" />
                    </label>
                    <span>{goal.goal_title}</span>
                  </div>
              </div>
            </div>
            )})
          }
      </div>
    </div>
    {/* 결과 */}
    <div>
      {isSuccess && '우왕 성공임'}
    </div>
  </div>)
}

export default TodayGoalRecord