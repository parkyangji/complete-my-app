import HomeGuest from "../components/user/HomeGuest";
import TodayGoalSection from "../components/home/TodayGoalSection";
import TodayRecord from "../components/home/TodayRecord"
import HomeUser from "../components/user/HomeUser"
import { useLoginStore } from "../store/useUserStore";

function Home() {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);

  return (
    <>
      <div className="bg-white px-6 pb-5 pt-7">
        {isLoggedIn ?
          <HomeUser /> : <HomeGuest />}
      </div>
      <div className="flex-1 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto">
        {isLoggedIn ?
          <TodayRecord /> : <TodayGoalSection />}
      </div>
    </>
  )
}

export default Home
