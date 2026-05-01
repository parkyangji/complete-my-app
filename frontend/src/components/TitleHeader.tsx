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
    <header className="bg-white px-6 pb-5 pt-6">
      {isButtonVisible && (
        <button
          type="button"
          onClick={handleBack}
          aria-label="이전"
          className="mb-10 flex h-8 w-8 items-center justify-start text-[1rem] text-[#454545] transition hover:text-[#080808]"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
      )}
      <h1 className="text-[1.45rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-[0.95rem] font-medium leading-normal text-[#b1b1b1]">
          {description}
        </p>
      )}
    </header>
  );
}

export default TitleHeader;
