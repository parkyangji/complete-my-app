import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

interface UserProfileSummaryProps {
  nickname: string;
  joinedAt: string;
  profileUrl: string;
  onClick: () => void;
}

function UserProfileSummary({ nickname, joinedAt, profileUrl, onClick }: UserProfileSummaryProps) {
  return (
    <div className="flex items-center gap-4">
      {profileUrl && (
        <img
          src={profileUrl}
          alt={`${nickname} 프로필 이미지`}
          className="h-20 w-20 shrink-0 rounded-full object-cover"
        />
      )}
      <div className="flex-1 min-w-0 flex gap-5 items-center">
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <p className="truncate text-sub-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
            {nickname}
          </p>
          <p className="mt-2 flex items-center gap-1 text-description leading-none text-[#181818]">
            <span className="whitespace-nowrap">가입일 {joinedAt}</span>
          </p>
        </div>
        <div onClick={onClick}>
          <FontAwesomeIcon
              icon={faChevronRight}
              className="text-description text-[#1f1f1f]"
              aria-hidden="true"
            />
        </div>
      </div>
    </div>
  );
}

export default UserProfileSummary;
