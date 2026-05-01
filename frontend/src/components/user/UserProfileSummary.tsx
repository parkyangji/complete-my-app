import { faCalendarDays } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface UserProfileSummaryProps {
  nickname: string;
  joinedAt: string;
}

function UserProfileSummary({ nickname, joinedAt }: UserProfileSummaryProps) {
  return (
    <div className="mt-10 flex items-center gap-6">
      <div
        className="h-[6.75rem] w-[6.75rem] shrink-0 rounded-full bg-[#dfe8fb]"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="truncate text-[1.35rem] font-extrabold leading-[1.25] text-[#080808]">
          {nickname}
        </p>
        <p className="mt-6 flex items-center gap-4 text-[1.2rem] font-medium leading-none text-[#181818]">
          <FontAwesomeIcon
            icon={faCalendarDays}
            className="text-[1.15rem]"
            aria-hidden="true"
          />
          <span>가입일 {joinedAt}</span>
        </p>
      </div>
    </div>
  );
}

export default UserProfileSummary;
