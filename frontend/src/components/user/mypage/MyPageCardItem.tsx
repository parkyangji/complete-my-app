import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { ReactNode } from "react";


interface MyPageCardItemProps {
  title: string;
  description?: string;
  value?: ReactNode;
  onClick: () => void;
  isReady?: boolean;
}

function MyPageCardItem({ title, description, value, onClick, isReady = true }: MyPageCardItemProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-3 text-left">
        <span className="font-bold text-[#080808]">{title}</span>
        {value && (
          <span className="flex-1 text-end text-description text-brand font-bold">{value}</span>
        )}
        {!isReady && (
          <span className='flex-1 text-end'>
            <span className="rounded-[10px] bg-[#fff5f5] px-2 py-1 text-[0.65rem] font-bold leading-none tracking-[-0.03em] text-warning">
              준비중
            </span>
          </span>
        )}
        <FontAwesomeIcon
            icon={faChevronRight}
            className="text-description text-[#1f1f1f]"
            aria-hidden="true"
          />
      </button>
     
      {description && (
        <p className="text-small text-[#666]">{description}</p>
      )}
    </div>
  )
}

export default MyPageCardItem
