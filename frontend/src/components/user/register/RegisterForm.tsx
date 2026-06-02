import { useState } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { check_username_api, register_api } from "../../../api/api";
import type { LoginDataResponse, RegisterRequest } from "../../../api/types";
import { useAPIRequest } from "../../../hooks/useAPIRequest";
import RegisterFieldActionButton from "./RegisterFieldActionButton";
import RegisterFieldFeedbackMessage from "./RegisterFieldFeedbackMessage";
import {
  createRegisterFieldValidations,
  REGISTER_FIELD_NAMES,
  registerFieldFeedbacks,
  registerFields,
  type RegisterFieldFeedback,
  type RegisterFieldAction,
} from "./registerFields";

function RegisterForm() {
  const { request: registerUser } = useAPIRequest<LoginDataResponse, RegisterRequest>(
    register_api
  );
  const { request: checkUsername } = useAPIRequest<{ available: boolean }, { username: string }>(
    check_username_api
  );
  const [checkedUsername, setCheckedUsername] = useState("");

  const {
    register, // input을 react-hook-form에 등록하는 함수
    handleSubmit, // form 제출 이벤트를 처리하는 함수
    getValues, // form의 현재 값을 가져오는 함수
    trigger, // 특정 필드의 유효성 검사를 트리거하는 함수
    setError,
    clearErrors,
    formState: { errors }, // 폼의 현재 상태 정보,
    control // 폼 컨트롤 객체, useWatch와 같은 다른 훅에서 폼 상태를 구독하는 데 사용
  } = useForm<RegisterRequest>({
    mode: "onChange", // 입력값이 변경될 때마다 유효성 검사를 실행하도록 설정 => deps: ["password"] 옵션과 함께 사용하여 password 필드가 변경될 때마다 passwordCheck 필드의 유효성 검사도 실행되도록 함.
  });

  const registerFieldValidations = createRegisterFieldValidations(getValues);
  // useWatch를 사용하여 username이 변경될 때마다 checkedUsername과 비교하여 피드백 메시지의 활성 상태를 결정하는 데 사용.
  const [username = ""] = useWatch({
    control,
    name: [
      REGISTER_FIELD_NAMES.username,
    ],
  });

  async function handleCheckUsername(username: string) {
    // if (!username.trim()) {
    //   trigger(REGISTER_FIELD_NAMES.username);
    //   return;
    // }
    const validate = await trigger(REGISTER_FIELD_NAMES.username);
    if (!validate) {
      return;
    }

    try {
      const result = await checkUsername({ username });
      if (result.success) {
        setCheckedUsername(username);
        clearErrors(REGISTER_FIELD_NAMES.username);
      } else {
        setCheckedUsername("");
        setError(REGISTER_FIELD_NAMES.username, {
          type: "manual",
          message: "이미 사용 중인 아이디입니다.",
        });
      }
      console.log("username check - ", result);
    } catch (error) {
      console.log(error);
    }
  }

  function handleFieldAction(action: RegisterFieldAction) {
    if (action === REGISTER_FIELD_NAMES.username) {
      handleCheckUsername(getValues(REGISTER_FIELD_NAMES.username));
    }
  }

  function renderFieldFeedback(feedback?: RegisterFieldFeedback) {
    if (!feedback) {
      return null;
    }

    const feedbackConfig = registerFieldFeedbacks[feedback];
    const isActive = feedbackConfig.isActive({
      username,
      checkedUsername,
    });

    return (
      <RegisterFieldFeedbackMessage
        active={isActive}
        message={isActive ? feedbackConfig.activeMessage : feedbackConfig.inactiveMessage}
      />
    );
  }

  const onSubmit: SubmitHandler<RegisterRequest> = async (formValues) => {
    // RESOLVED : 클라이언트 비밀번호 확인 비교 코드 필요 => createRegisterFieldValidations 함수
    try {
      await registerUser(formValues);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      id="register"
      noValidate
      className="flex w-full flex-col gap-5"
    >
      <h1 className="mb-4 text-sub-title font-bold leading-tight tracking-[-0.01em]">
        회원 가입
      </h1>
      {registerFields.map((field) => {
        const error = errors[field.name];

        return (
          <div key={field.name} className="flex flex-col gap-2">
            <label htmlFor={field.name} className="text-description font-bold leading-7 text-[#080808]">
              {field.label} <span className="text-error">*</span>
            </label>
            <div className="flex h-[3.75rem] gap-2.5">
              <input
                id={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                className="min-w-0 flex-1 rounded-[10px] border border-grey focus:border-[#646464] bg-white px-4 text-body font-medium text-[#080808] outline-0 transition"
                {...register(field.name, registerFieldValidations[field.name])}
              />
              <RegisterFieldActionButton
                action={field.action}
                onAction={handleFieldAction}
              />
            </div>
            {error && (
              <p className="text-description font-medium text-error">{error.message}</p>
            )}
            {renderFieldFeedback(field.feedback)}
          </div>
        );
      })}
    </form>
  )
}

export default RegisterForm
