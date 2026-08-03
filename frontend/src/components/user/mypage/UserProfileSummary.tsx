import { faCalendarDays } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface UserProfileSummaryProps {
  nickname: string;
  joinedAt: string;
}

function UserProfileSummary({ nickname, joinedAt }: UserProfileSummaryProps) {
  return (
    <div className="flex items-center gap-5">
      <div
        className="h-15 w-15 shrink-0 rounded-full bg-sub-brand"
        aria-hidden="true"
      />
      <div className="flex-1 min-w-0 flex gap-5">
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <p className="truncate text-sub-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
            {nickname}
          </p>
          <p className="mt-2 flex items-center gap-2 text-description leading-none text-[#181818]">
            <FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />
            <span className="whitespace-nowrap">가입일 {joinedAt}</span>
          </p>
        </div>
        <div className="shrink-0 self-center py-2 px-3 bg-neutral-100 rounded-[5px] inline-flex justify-center items-center">
          <span className="text-[10px] whitespace-nowrap">닉네임 변경</span>
        </div>
      </div>
    </div>
  );
}

export default UserProfileSummary;
