import HomeGuest from "../components/user/HomeGuest";
import TodayGoalSection from "../components/home/TodayGoalSection";
import HomeUser from "../components/user/HomeUser"
import { useLoginStore } from "../store/useUserStore";
// import PerfectionCheckSection from "../components/home/PerfectionCheckSection";
import { useHomeDailyGoals } from "../hooks/useHomeDailyGoals";
import { useDailyGoalsExpiry } from "../hooks/useDailyGoalsExpiry";
// import { useEffect } from "react";
// import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

function Home() {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  useHomeDailyGoals(isLoggedIn);
  useDailyGoalsExpiry(isLoggedIn);

  // const dailyRecordGoals = useDailyRecordGoalsStore((state) => state.dailyRecordGoals); // dailyRecordGoals를 구독하여 상태 변경 시 컴포넌트가 리렌더링되도록 함.
  
  // useEffect(() => {
  //   console.log("dailyRecordGoals :", dailyRecordGoals);
  // }, [dailyRecordGoals]);

  return (
    <>
      <div className="bg-white px-6 pb-5 pt-7">
        {isLoggedIn ?
          <HomeUser /> : <HomeGuest />}
      </div>
      <div className="flex-1 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto">
        {isLoggedIn ?
        <>
          <TodayGoalSection /> 
          {/* <PerfectionCheckSection /> */}
        </>
        : <TodayGoalSection />
        }
      </div>
    </>
  )
}

export default Home
