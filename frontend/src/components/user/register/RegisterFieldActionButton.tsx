interface RegisterFieldActionButtonProps {
  buttonLabel: string;
  onAction: () => void;
}

function RegisterFieldActionButton({
  buttonLabel,
  onAction,
}: RegisterFieldActionButtonProps) {

  return (
    <button
      type="button"
      className="w-[6.25rem] shrink-0 rounded-[10px] bg-black font-medium leading-7 text-white"
      onClick={onAction}
    >
      {buttonLabel}
    </button>
  );
}

export default RegisterFieldActionButton;
