interface RegisterFieldActionButtonProps {
  id: string;
  buttonLabel: string;
  onAction: () => void;
  disabled : boolean;
}

function RegisterFieldActionButton({
  id,
  buttonLabel,
  onAction,
  disabled
}: RegisterFieldActionButtonProps) {
  // React에서는 prop 값이 undefined이면 DOM 속성 자체를 렌더링하지 않습니다.
  return (
    <button
      id={id}
      type="button"
      className="w-[6.25rem] shrink-0 rounded-[10px] bg-black font-medium leading-7 text-white disabled:bg-[#f1f1f1]! disabled:text-[#a9a9a9]!"
      onClick={onAction}
      disabled={disabled}
    >
      {buttonLabel}
    </button>
  );
}

export default RegisterFieldActionButton;
