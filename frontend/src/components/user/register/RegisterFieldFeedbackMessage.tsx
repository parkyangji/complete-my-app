interface RegisterFieldFeedbackMessageProps {
  isPassed: boolean;
  message: string;
}

function RegisterFieldFeedbackMessage({
  isPassed,
  message,
}: RegisterFieldFeedbackMessageProps) {
  const textColor = isPassed ? "text-success" : "text-error";
  return (
    <span className={`flex items-center gap-2 ${textColor} text-small`}>
      <span className={`text-description font-medium`}>{message}</span>
    </span>
  );
}

export default RegisterFieldFeedbackMessage;
