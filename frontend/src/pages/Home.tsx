import TodayRecord from "../components/home/TodayRecord"
import HomeUser from "../components/user/HomeUser"
import { useLoginStore } from "../store/useUserStore";

function Home() {
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);

  return (
    <div className="flex min-h-full flex-col">
      <HomeUser />
      {isLoggedIn && <TodayRecord />}
    </div>
  )
}

export default Home
