import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";

interface MyPageCardProps {
  title: string;
  children?: ReactNode;
  isReady?: boolean;
}

function MyPageCard({ title, children, isReady = true }: MyPageCardProps) {
  return (
    <section className="rounded-[15px] bg-white px-5 py-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="min-w-0 text-[1.3rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-3">
          {!isReady && (
            <span className="rounded-[10px] bg-[#fff5f5] px-3 py-2 text-[0.75rem] font-bold leading-none tracking-[-0.03em] text-[#f06464]">
              준비중
            </span>
          )}
          <FontAwesomeIcon
            icon={faChevronRight}
            className="text-[1.25rem] text-[#1f1f1f]"
            aria-hidden="true"
          />
        </div>
      </div>
      {children}
    </section>
  );
}

export default MyPageCard;
