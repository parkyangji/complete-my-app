import Condition from "../components/home/Condition"
import TodayRecord from "../components/home/TodayRecord"
import HomeUser from "../components/user/HomeUser"
import { useLoginStore } from "../store/useUserStore";

function Home() {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);

  return (
    <div className="flex flex-col">
      <HomeUser />
      {isLoggedIn && <>
      <Condition />
      <TodayRecord />
      </>}
    </div>
  )
}

export default Home