// import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";

interface MyPageCardProps {
  title?: string;
  children?: ReactNode;
  isReady?: boolean;
}

function MyPageCard({ title, children, isReady = true }: MyPageCardProps) {
  return (
    <div className="app-card-ui flex flex-col gap-6">
      {title && (
        <h2 className="min-w-0 text-sub-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          {title}
        </h2>
      )}
      {!isReady && (
        <div className="flex shrink-0 items-center gap-3">
            <span className="rounded-[10px] bg-[#fff5f5] px-3 py-2 text-[0.75rem] font-bold leading-none tracking-[-0.03em] text-warning">
              준비중
            </span>
        </div>
      )}

      {children}
    </div>
  );
}

export default MyPageCard;
