import { register_api } from "../../api/api";
import type { LoginDataResponse, RegisterRequest } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import type { FormEvent } from "react";

const registerFields = [
  {
    id: "username",
    name: "username",
    label: "아이디",
    type: "text",
    autoComplete: "username",
    hasAction: true,
  },
  {
    id: "nickname",
    name: "nickname",
    label: "닉네임",
    type: "text",
    autoComplete: "nickname",
  },
  {
    id: "password",
    name: "password",
    label: "비밀번호",
    type: "password",
    autoComplete: "new-password",
  },
  {
    id: "password-check",
    name: "password-check",
    label: "비밀번호 확인",
    type: "password",
    autoComplete: "new-password",
  },
  {
    id: "phone",
    name: "phone",
    label: "휴대폰 번호",
    type: "tel",
    autoComplete: "tel",
  },
]

function RegisterForm() {
  const { request: register } = useAPIRequest<LoginDataResponse, RegisterRequest>(
    (params) => register_api(params)
  );

  function validateForm(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const requiredInputs = Array.from(
      form.querySelectorAll<HTMLInputElement>("input[required]")
    );
    const hasEmptyInput = requiredInputs.some((input) => !input.value.trim());

    if (hasEmptyInput) {
      event.preventDefault();
      alert("필수 정보를 모두 입력해 주세요.");
    }
  }

  async function formAction(formData : FormData){
    const rawData = Object.fromEntries(formData);
    const data: RegisterRequest = {
      username: String(rawData.username ?? ""),
      nickname: String(rawData.nickname ?? ""),
      password: String(rawData.password ?? ""),
      phone: String(rawData.phone ?? ""),
    };
    console.log("register form - ", data);

    // TODO : 클라이언트 비밀번호 확인 비교 코드 필요

    try {
      await register(data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <form action={formAction} id="register" noValidate onSubmit={validateForm} className="flex w-full flex-col gap-5">
      <h1 className="mb-4 text-title font-bold leading-tight tracking-[-0.01em]">
        회원 가입
      </h1>
      {registerFields.map((field) => (
        <div key={field.id} className="flex flex-col gap-2">
          <label htmlFor={field.id} className="text-description font-bold leading-7 text-[#080808]">
            {field.label} <span className="text-[#ff1d1d]">*</span>
          </label>
          <div className="flex h-[3.75rem] gap-2.5">
            <input
              id={field.id}
              type={field.type}
              name={field.name}
              required
              autoComplete={field.autoComplete}
              className="min-w-0 flex-1 rounded-[10px] border border-[#6c6c6c] bg-white px-4 text-[1rem] font-medium text-[#080808] outline-0 transition focus:border-black"
            />
            {field.hasAction && (
              <button
                type="button"
                className="w-[6.25rem] shrink-0 rounded-[10px] bg-black font-medium leading-7 text-white"
              >
                중복확인
              </button>
            )}
          </div>
        </div>
      ))}
    </form>
  )
}

export default RegisterForm
