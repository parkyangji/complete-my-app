import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router";

interface TitleHeaderProps {
  title: string;
  description?: string;
  isButtonVisible?: boolean;
  onBackClick?: () => void;
}

function TitleHeader({
  title,
  description,
  isButtonVisible = true,
  onBackClick,
}: TitleHeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBackClick) {
      onBackClick();
      return;
    }
    navigate(-1);
  };

  return (
    <header className="bg-white px-6 pb-9 pt-6">
      {isButtonVisible && (
        <button
          type="button"
          onClick={handleBack}
          aria-label="이전"
          className="mb-14 flex h-8 w-8 items-center justify-start text-[1.15rem] text-[#454545] transition hover:text-[#080808]"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
      )}
      <h1 className="text-[2rem] font-extrabold leading-[1.2] text-[#080808]">
        {title}
      </h1>
      {description && (
        <p className="mt-5 text-[1.35rem] font-medium leading-[1.35] text-[#a1a1a1]">
          {description}
        </p>
      )}
    </header>
  );
}

export default TitleHeader;
