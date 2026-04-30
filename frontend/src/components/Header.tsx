import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router";

interface HeaderProps {
  isButtonVisible?: boolean;
  onBackClick?: () => void;
}

function Header({ isButtonVisible = true, onBackClick }: HeaderProps) {
  const navigate = useNavigate();
  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
      return;
    }
    navigate(-1);
  };

  return (
    <div className="px-6 pb-2 pt-6">
        {isButtonVisible && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="이전"
            className="flex items-center justify-center rounded-full text-[1.0rem] text-[#454545] transition hover:bg-neutral-100"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>)}
    </div>
  )
}

export default Header