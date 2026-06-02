import {
  registerFieldActionLabels,
  type RegisterFieldAction,
} from "./registerFields";

interface RegisterFieldActionButtonProps {
  action?: RegisterFieldAction;
  onAction: (action: RegisterFieldAction) => void;
}

function RegisterFieldActionButton({
  action,
  onAction,
}: RegisterFieldActionButtonProps) {
  if (!action) {
    return null;
  }

  return (
    <button
      type="button"
      className="w-[6.25rem] shrink-0 rounded-[10px] bg-black font-medium leading-7 text-white"
      onClick={() => onAction(action)}
    >
      {registerFieldActionLabels[action]}
    </button>
  );
}

export default RegisterFieldActionButton;
