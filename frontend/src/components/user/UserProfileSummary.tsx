import { faCalendarDays } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface UserProfileSummaryProps {
  nickname: string;
  joinedAt: string;
}

function UserProfileSummary({ nickname, joinedAt }: UserProfileSummaryProps) {
  return (
    <div className="mt-7 flex items-center gap-5">
      <div
        className="h-20 w-20 shrink-0 rounded-full bg-[#dfe8ff]"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="truncate text-[1.15rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          {nickname}
        </p>
        <p className="mt-4 flex items-center gap-3 text-[0.95rem] font-medium leading-none text-[#181818]">
          <FontAwesomeIcon
            icon={faCalendarDays}
            className="text-[0.95rem]"
            aria-hidden="true"
          />
          <span>가입일 {joinedAt}</span>
        </p>
      </div>
    </div>
  );
}

export default UserProfileSummary;
