import type { HTMLInputTypeAttribute } from "react";
import type { RegisterOptions, UseFormGetValues } from "react-hook-form";
import type { RegisterRequest } from "../../../api/types";

export const REGISTER_FIELD_NAMES = {
  username: "username",
  nickname: "nickname",
  password: "password",
  passwordCheck: "passwordCheck",
  phone: "phone",
} as const ; // 값 as 타입 (const, string, number, HTMLElement ...)
// } as const satisfies Record<string, keyof RegisterRequest>; 
// API 요청 타입과 일치하도록 필드 이름을 정의. as const로 각 필드 이름이 리터럴 타입이 되도록 함. satisfies Record<string, keyof RegisterRequest>로 REGISTER_FIELD_NAMES 객체가 RegisterRequest의 키 중 하나인 값만 가지도록 타입 검증. / RegisterRequest가 없는 경우 필드 상수를 원본으로 두고 타입을 거기서 만들 수 있음.

// 회원 가입 필드에서 추가 버튼이 필요한 필드를 정의함.
export type RegisterFieldAction = typeof REGISTER_FIELD_NAMES.username; // 액션이 늘어나면 | 로 추가
export type RegisterFieldFeedback = "usernameChecked";

interface RegisterFieldFeedbackContext {
  username: string;
  checkedUsername: string;
}

export interface RegisterField {
  name: keyof RegisterRequest;
  label: string;
  type: HTMLInputTypeAttribute;
  autoComplete?: string;
  action?: RegisterFieldAction;
  feedback?: RegisterFieldFeedback;
};

export const registerFields : RegisterField[] = [
  {
    name: REGISTER_FIELD_NAMES.username,
    label: "아이디",
    type: "text",
    autoComplete: "username",
    action: REGISTER_FIELD_NAMES.username,
    feedback: "usernameChecked",
  },
  {
    name: REGISTER_FIELD_NAMES.nickname,
    label: "닉네임",
    type: "text",
    autoComplete: "nickname",
  },
  {
    name: REGISTER_FIELD_NAMES.password,
    label: "비밀번호",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: REGISTER_FIELD_NAMES.passwordCheck,
    label: "비밀번호 확인",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: REGISTER_FIELD_NAMES.phone,
    label: "휴대폰 번호",
    type: "tel",
    autoComplete: "tel",
  },
] 

export const registerFieldActionLabels: Record<RegisterFieldAction, string> = {
  [REGISTER_FIELD_NAMES.username]: "중복확인",
};

type RegisterFieldValidations = {
  [FieldName in keyof RegisterRequest]: RegisterOptions<RegisterRequest, FieldName>;
};

export function createRegisterFieldValidations(
  getValues: UseFormGetValues<RegisterRequest>,
): RegisterFieldValidations {
  return {
    [REGISTER_FIELD_NAMES.username]: {
      required: "아이디를 입력해 주세요.",
      validate: (value) => {
        if (!value.trim()) {
          return "아이디를 입력해 주세요.";
        }
      }
    },
    [REGISTER_FIELD_NAMES.nickname]: {
      required: "닉네임을 입력해 주세요.",
    },
    [REGISTER_FIELD_NAMES.password]: {
      required: "비밀번호를 입력해 주세요.",
    },
    [REGISTER_FIELD_NAMES.passwordCheck]: {
      required: "비밀번호 확인을 입력해 주세요.",
      deps: [REGISTER_FIELD_NAMES.password], // “password가 바뀔 때 이 검증도 다시 봐줘”
      validate: (value) =>
        value === getValues(REGISTER_FIELD_NAMES.password) || "비밀번호가 일치하지 않습니다.",
    },
    [REGISTER_FIELD_NAMES.phone]: {
      required: "휴대폰 번호를 입력해 주세요.",
    },
  };
}

export const registerFieldFeedbacks: Record<
  RegisterFieldFeedback,
  {
    activeMessage: string;
    inactiveMessage: string;
    isActive: (context: RegisterFieldFeedbackContext) => boolean;
  }
> = {
  usernameChecked: {
    activeMessage: "중복 검사를 완료했습니다.",
    inactiveMessage: "중복 검사를 완료해 주세요.",
    isActive: ({ username, checkedUsername }) =>
      Boolean(username) && username === checkedUsername,
  },
};
