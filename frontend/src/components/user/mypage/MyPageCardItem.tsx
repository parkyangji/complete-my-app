import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";


interface MyPageCardItemProps {
  title: string;
  description?: string;
  value?: string;
  onClick: () => void;
}

function MyPageCardItem({ title, description, value, onClick }: MyPageCardItemProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div onClick={onClick} className="flex items-center justify-between gap-3">
        <span className="font-bold text-[#080808]">{title}</span>
        {value && (
          <span className="flex-1 text-end text-description text-brand font-bold">{value}</span>
        )}
        <FontAwesomeIcon
            icon={faChevronRight}
            className="text-description text-[#1f1f1f]"
            aria-hidden="true"
          />
      </div>
     
      {description && (
        <p className="text-small text-[#666]">{description}</p>
      )}
    </div>
  )
}

export default MyPageCardItem