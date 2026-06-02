import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";

interface RegisterFieldFeedbackMessageProps {
  active: boolean;
  message: string;
}

function RegisterFieldFeedbackMessage({
  active,
  message,
}: RegisterFieldFeedbackMessageProps) {
  const textColor = active ? "text-[#008a3d]" : "text-[#b0b0b0]";

  return (
    <span className={`flex items-center gap-2 ${textColor} text-small`}>
      <FontAwesomeIcon icon={faCheck} />
      <span className={`text-description font-medium`}>{message}</span>
    </span>
  );
}

export default RegisterFieldFeedbackMessage;
