import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useLoginStore } from "../../store/useUserStore"
import { faCircleUser } from "@fortawesome/free-solid-svg-icons";

function HomeUser() {
  const loginUser = useLoginStore((state) => state.user);
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);
  console.log("HomeUser - ", loginUser);
  return (
    isLoggedIn 
    && <div className="w-80 inline-flex justify-between items-center gap-11">
        <span>{loginUser?.user.nickname} 님</span>
        <span><FontAwesomeIcon icon={faCircleUser} /></span>
    </div>  
  )
}

export default HomeUser