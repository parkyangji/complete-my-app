import type { HTMLInputTypeAttribute } from "react";
import type {
  FieldError,
  RegisterOptions,
  UseFormRegister,
} from "react-hook-form";
import type { RegisterRequest } from "../../../api/types";
import RegisterFieldFeedbackMessage from "./RegisterFieldFeedbackMessage";

interface RegisterTextFieldProps<FieldName extends keyof RegisterRequest> {
  name: FieldName;
  label: string;
  type: HTMLInputTypeAttribute;
  autoComplete?: string;
  register: UseFormRegister<RegisterRequest>;
  validation: RegisterOptions<RegisterRequest, FieldName>;
  error?: FieldError;
}

function RegisterTextField<FieldName extends keyof RegisterRequest>({
  name,
  label,
  type,
  autoComplete,
  register,
  validation,
  error,
}: RegisterTextFieldProps<FieldName>) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-description font-bold leading-7 text-[#080808]">
        {label} <span className="text-error">*</span>
      </label>
      <div className="flex h-[3.75rem] gap-2.5">
        <input
          id={name}
          type={type}
          autoComplete={autoComplete}
          className="min-w-0 flex-1 rounded-[10px] border border-grey bg-white px-4 text-body font-medium text-[#080808] outline-0 transition focus:border-[#646464]"
          {...register(name, validation)}
        />
      </div>
      {error && <RegisterFieldFeedbackMessage isPassed={false} message={error.message || ""} />}
    </div>
  );
}

export default RegisterTextField;
