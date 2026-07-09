import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { check_username_api, register_api } from "../../../api/api";
import type { LoginDataResponse, RegisterRequest } from "../../../api/types";
import { useAPIRequest } from "../../../hooks/useAPIRequest";
import {
  basicRegisterFields,
  createRegisterFieldValidations,
  REGISTER_FIELD_NAMES,
} from "./registerFields";
import RegisterTextField from "./RegisterTextField";
import RegisterUsernameField from "./RegisterUsernameField";

interface RegisterFormProps {
  onValidateAgreements: () => boolean;
}

function RegisterForm({ onValidateAgreements }: RegisterFormProps) {
  const { request: registerUser } = useAPIRequest<LoginDataResponse, RegisterRequest>(
    register_api
  );
  const { request: checkUsername } = useAPIRequest<{ available: boolean }, { username: string }>(
    check_username_api, false
  );

  const {
    register, // input을 react-hook-form에 등록하는 함수
    handleSubmit, // form 제출 이벤트를 처리하는 함수
    getValues, // form의 현재 값을 가져오는 함수
    trigger, // 특정 필드의 유효성 검사를 트리거하는 함수
    setError, // 특정 필드에 에러를 설정하는 함수
    // clearErrors,
    formState: { errors }, // 폼의 현재 상태 정보,
    // control // 폼 컨트롤 객체, useWatch와 같은 다른 훅에서 폼 상태를 구독하는 데 사용
  } = useForm<RegisterRequest>({
    mode: "onChange", // 입력값이 변경될 때마다 유효성 검사를 실행하도록 설정 => deps: ["password"] 옵션과 함께 사용하여 password 필드가 변경될 때마다 passwordCheck 필드의 유효성 검사도 실행되도록 함.
  });

  const registerFieldValidations = createRegisterFieldValidations(getValues);
  // // useWatch를 사용하여 username이 변경될 때마다 checkedUsername과 비교하여 피드백 메시지의 활성 상태를 결정하는 데 사용.
  // const [username = ""] = useWatch({
  //   control,
  //   name: [
  //     REGISTER_FIELD_NAMES.username,
  //   ],
  // });

  // TODO : 2026.06.20 중복확인 체크 됐는지 input hidden 필드로 관리하여, 아이디 관련 필드는 모두 RegisterUsernameField에서 관리할 수 있도록 수정 고려
  const [passedUsername, setPassedUsername] = useState(false);
  
  async function handleCheckUsername(username: string) {
    const validate = await trigger(REGISTER_FIELD_NAMES.username);
    if (!validate) {
      return;
    }

    try {
      const result = await checkUsername({ username });
      if (result.success) {
        setPassedUsername(true);
      } else {
        setPassedUsername(false);
      }
      console.log("username check - ", result);
    } catch (error) {
      console.log(error);
    }

  }

  function setErrorPassedUserName() : boolean {
    if (!passedUsername) {
      setError(REGISTER_FIELD_NAMES.username, {
        type: "manual",
        message: "아이디 중복확인을 완료해 주세요.",
      },
      {
        shouldFocus: true,
      });
      return false;
    }
    return true;
  }

  const onSubmit: SubmitHandler<RegisterRequest> = async (formValues) => {
    // RESOLVED : 클라이언트 비밀번호 확인 비교 코드 필요 => createRegisterFieldValidations 함수
    if (!onValidateAgreements()) {
      alert("필수 약관에 모두 동의해 주세요.");
      return;
    }
    if (!setErrorPassedUserName()) {
      return;
    }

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
      <RegisterUsernameField
        register={register}
        validation={registerFieldValidations[REGISTER_FIELD_NAMES.username]}
        error={errors.username}
        onCheckUsername={() => handleCheckUsername(getValues(REGISTER_FIELD_NAMES.username))}
      />

      {basicRegisterFields.map((field) => (
        <RegisterTextField
          key={field.name}
          name={field.name}
          label={field.label}
          type={field.type}
          autoComplete={field.autoComplete}
          register={register}
          validation={registerFieldValidations[field.name]}
          error={errors[field.name]}
        />
      ))}
    </form>
  )
}

export default RegisterForm
