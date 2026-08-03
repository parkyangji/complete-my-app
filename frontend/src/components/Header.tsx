import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router";

interface HeaderProps {
  title?: string;
  isButtonVisible?: boolean;
  onBackClick?: () => void;
}

function Header({ title, isButtonVisible = true, onBackClick }: HeaderProps) {
  const navigate = useNavigate();
  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
      return;
    }
    navigate(-1);
  };

  return (
    <div className="px-6 pb-2 pt-4">
      <div className="flex justify-center relative">
        {isButtonVisible && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="이전"
            className="absolute left-0 flex items-center justify-center rounded-full text-[1.0rem] text-[#454545] transition hover:bg-neutral-100"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>)}
        {title && <h1 className="font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">{title}</h1>}
      </div>
    </div>
  )
}

export default Header