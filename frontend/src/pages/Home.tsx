import Condition from "../components/home/Condition"
import TodayRecord from "../components/home/TodayRecord"
import HomeUser from "../components/user/HomeUser"

function Home() {
  return (
    <div className="flex flex-col self-stretch">
      <HomeUser />
      <Condition />
      <TodayRecord />
    </div>
  )
}

export default Home