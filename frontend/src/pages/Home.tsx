import HomeGuest from "../components/user/HomeGuest";
import TodayGoalSection from "../components/home/TodayGoalSection";
import HomeUser from "../components/user/HomeUser"
import { useLoginStore } from "../store/useUserStore";
// import PerfectionCheckSection from "../components/home/PerfectionCheckSection";
import { useHomeDailyGoals } from "../hooks/useHomeDailyGoals";
import { useDailyGoalsExpiry } from "../hooks/useDailyGoalsExpiry";
// import { useEffect } from "react";
// import { useDailyRecordGoalsStore } from "../store/useDailyRecordGoalStore";

function Home({ isInitializing }: { isInitializing: boolean }) {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  const { isLoading, hasError, retry } = useHomeDailyGoals(isLoggedIn);
  useDailyGoalsExpiry(isLoggedIn);
  
  return (
    <>
      <div className="flex justify-between items-center bg-white px-6 pb-5 pt-7">
        {isLoggedIn ?
          <HomeUser /> : <HomeGuest />}
      </div>
      <div className="flex-1 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto">
        <TodayGoalSection
          isLoading={isInitializing || isLoading}
          onRetry={hasError ? retry : undefined}
        />
      </div>
    </>
  )
}

export default Home
