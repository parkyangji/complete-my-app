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
    <section className="rounded-[1.5rem] bg-white px-6 py-7">
      <div className="flex items-center justify-between gap-4">
        <h2 className="min-w-0 text-[1.45rem] font-extrabold leading-[1.3] text-[#080808]">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-5">
          {!isReady && (
            <span className="rounded-full bg-[#fff5f5] px-3 py-2 text-[1rem] font-extrabold leading-none text-[#f06464]">
              준비중
            </span>
          )}
          <FontAwesomeIcon
            icon={faChevronRight}
            className="text-[1.9rem] text-[#1f1f1f]"
            aria-hidden="true"
          />
        </div>
      </div>
      {children}
    </section>
  );
}

export default MyPageCard;
