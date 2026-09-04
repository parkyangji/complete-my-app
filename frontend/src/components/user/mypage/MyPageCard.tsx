// import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";

interface MyPageCardProps {
  title?: string;
  children?: ReactNode;
}

function MyPageCard({ title, children }: MyPageCardProps) {
  return (
    <div className="app-card-ui flex flex-col gap-6">
      {title && (
        <h2 className="min-w-0 text-sub-title font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

export default MyPageCard;
