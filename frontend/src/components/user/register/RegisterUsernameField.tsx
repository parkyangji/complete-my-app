import type {
  FieldError,
  RegisterOptions,
  UseFormRegister,
} from "react-hook-form";
import type { RegisterRequest } from "../../../api/types";
import RegisterFieldActionButton from "./RegisterFieldActionButton";
import RegisterFieldFeedbackMessage from "./RegisterFieldFeedbackMessage";
import { REGISTER_FIELD_NAMES } from "./registerFields";

interface RegisterUsernameFieldProps {
  register: UseFormRegister<RegisterRequest>;
  validation: RegisterOptions<RegisterRequest, typeof REGISTER_FIELD_NAMES.username>;
  error?: FieldError;
  onCheckUsername: () => void;
}

function RegisterUsernameField({
  register,
  validation,
  error,
  onCheckUsername,
}: RegisterUsernameFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={REGISTER_FIELD_NAMES.username} className="text-description font-bold leading-7 text-[#080808]">
        아이디 <span className="text-error">*</span>
      </label>
      <div className="flex h-[3.75rem] gap-2.5">
        <input
          id={REGISTER_FIELD_NAMES.username}
          type="text"
          autoComplete="username"
          className="min-w-0 flex-1 rounded-[10px] border border-grey bg-white px-4 text-body font-medium text-[#080808] outline-0 transition focus:border-[#646464]"
          {...register(REGISTER_FIELD_NAMES.username, validation)}
        />
        <RegisterFieldActionButton
          buttonLabel="중복확인"
          onAction={onCheckUsername}
        />
      </div>
      {error && <RegisterFieldFeedbackMessage isPassed={false} message={error.message || ""} />}
    </div>
  );
}

export default RegisterUsernameField;
