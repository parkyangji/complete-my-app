import type { Dispatch, SetStateAction } from "react";
import type { ChangeEvent } from "react";
import {
  useWatch,
  type Control,
  type FieldError,
  type RegisterOptions,
  type UseFormRegister,
  type UseFormSetError,
} from "react-hook-form";
import type { RegisterRequest } from "../../../api/types";
import RegisterFieldActionButton from "./RegisterFieldActionButton";
import RegisterFieldFeedbackMessage from "./RegisterFieldFeedbackMessage";
import { isValidUsernameInput, REGISTER_FIELD_NAMES } from "./registerFields";
import { useAPIRequest } from "../../../hooks/useAPIRequest";
import { check_username_api } from "../../../api/api";

interface RegisterUsernameFieldProps {
  register: UseFormRegister<RegisterRequest>;
  trigger: (name?: keyof RegisterRequest | undefined) => Promise<boolean>;
  getValues: (fieldName: keyof RegisterRequest) => string;
  setError: UseFormSetError<RegisterRequest>;
  control: Control<RegisterRequest>;
  validation: RegisterOptions<RegisterRequest, typeof REGISTER_FIELD_NAMES.username>;
  error?: FieldError;
  passedUsername: boolean;
  setPassedUsername: Dispatch<SetStateAction<boolean>>;
}

function RegisterUsernameField({
  register,
  trigger,
  getValues,
  setError,
  control,
  validation,
  error,
  passedUsername,
  setPassedUsername
}: RegisterUsernameFieldProps) {
  const { request: checkUsername } = useAPIRequest<{ available: boolean }, { username: string }>(
    check_username_api, false
  );

  const username = useWatch({
    control,
    name: REGISTER_FIELD_NAMES.username,
  });
  const isCheckUsernameDisabled = !isValidUsernameInput(username);

  const handleClickCheckUsername = async (username: string) => {
    const validate = await trigger(REGISTER_FIELD_NAMES.username);
    if (!validate) {
      return;
    }

    try {
      const result = await checkUsername({ username });
      if (result.success) {
        setPassedUsername(true);
      } else {
        setError(REGISTER_FIELD_NAMES.username, {
          type: "manual",
          message: "아이디 중복확인을 완료해 주세요.",
        },
        {
          shouldFocus: true,
        });

        setPassedUsername(false);
      }

      alert(result.message);
      console.log("username check - ", result);
    } catch (error) {
      console.log(error);
    }

  }

  const usernameRegister = register(REGISTER_FIELD_NAMES.username, validation);

  const handleChangeUsername = (event: ChangeEvent<HTMLInputElement>) => {
    usernameRegister.onChange(event);

    if (passedUsername) {
      setPassedUsername(false);
    }
  }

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
          {...usernameRegister}
          onChange={handleChangeUsername}
        />
        <RegisterFieldActionButton
          id="check-username-btn"
          buttonLabel="중복확인"
          onAction={() => handleClickCheckUsername(getValues(REGISTER_FIELD_NAMES.username))}
          disabled={isCheckUsernameDisabled}
        />
      </div>
      {error && <RegisterFieldFeedbackMessage isPassed={false} message={error.message || ""} />}
    </div>
  );
}

export default RegisterUsernameField;
