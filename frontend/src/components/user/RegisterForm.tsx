import { register_api } from "../../api/api";
import type { LoginDataResponse, RegisterRequest } from "../../api/types";
import { useAPIRequest } from "../../hooks/useAPIRequest";

function RegisterForm() {
  const { request: register } = useAPIRequest<LoginDataResponse, RegisterRequest>(
    (params) => register_api(params)
  );

  async function formAction(formData : FormData){
    const data: RegisterRequest = Object.fromEntries(formData) as unknown as RegisterRequest;
    console.log("register form - ", data);

    // TODO : 클라이언트 비밀번호 확인 비교 코드 필요

    try {
      await register(data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <form action={formAction} id="register" className="self-stretch inline-flex flex-col justify-center items-center gap-7 overflow-hidden">
      {/* <div>
        <label>
          아이디 
          <input type="username" name="username" id="username" autoComplete="username"/>
        </label>
      </div>
      <div>
        <label>
          비밀번호 
          <input type="password" name="password" id="password" autoComplete="current-password"/>
        </label>
      </div> */}
        <div className="self-stretch relative flex flex-col justify-start items-start gap-2.5">
          <div className="self-stretch justify-start text-stone-500 text-base font-normal font-['Inter'] leading-4">아이디</div>
          <div className="self-stretch h-14 bg-white inline-flex justify-start items-start gap-2.5">
            <input type="text" name="username" id="username" autoComplete="username" className="flex-1 self-stretch relative rounded-[10px] border border-stone-500" />
            <div className="w-24 self-stretch relative bg-black rounded-[10px] overflow-hidden">
              <div className="left-[13px] top-[14px] absolute justify-start text-white text-xl font-semibold font-['Inter'] leading-8">중복확인</div>
            </div>
          </div>
          <div className="w-3.5 h-2.5 left-[45px] top-0 absolute justify-start text-red-600 text-base font-normal font-['Inter'] leading-4">*</div>
        </div>
        <div className="self-stretch relative flex flex-col justify-start items-start gap-2.5">
          <div className="self-stretch justify-start text-stone-500 text-base font-normal font-['Inter'] leading-4">닉네임</div>
          <input type="text" name="nickname" id="nickname" className="self-stretch h-14 relative bg-white rounded-[10px] border border-stone-500" />
          <div className="w-3.5 h-2.5 left-[49px] top-0 absolute justify-start text-red-600 text-base font-normal font-['Inter'] leading-4">*</div>
        </div>
        <div className="self-stretch relative flex flex-col justify-start items-start gap-2.5">
          <div className="self-stretch justify-start text-stone-500 text-base font-normal font-['Inter'] leading-4">비밀번호</div>
          <input type="password" name="password" id="password" className="self-stretch h-14 relative bg-white rounded-[10px] border border-stone-500" />
          <div className="w-3.5 h-2.5 left-[63px] top-0 absolute justify-start text-red-600 text-base font-normal font-['Inter'] leading-4">*</div>
        </div>
        <div className="self-stretch relative flex flex-col justify-start items-start gap-2.5">
          <div className="self-stretch justify-start text-stone-500 text-base font-normal font-['Inter'] leading-4">비밀번호 확인</div>
          <input type="password" name="password-check" id="password-check" className="self-stretch h-14 relative bg-white rounded-[10px] border border-stone-500" />
          <div className="w-3.5 h-2.5 left-[93px] top-0 absolute justify-start text-red-600 text-base font-normal font-['Inter'] leading-4">*</div>
        </div>
        <div className="self-stretch relative flex flex-col justify-start items-start gap-2.5">
          <div className="self-stretch justify-start text-stone-500 text-base font-normal font-['Inter'] leading-4">휴대폰 번호</div>
          <input type="text" name="phone" id="phone" className="self-stretch h-14 relative bg-white rounded-[10px] border border-stone-500" />
          <div className="w-3.5 h-2.5 left-[79px] top-0 absolute justify-start text-red-600 text-base font-normal font-['Inter'] leading-4">*</div>
        </div>
      <button className="self-stretch px-36 py-5 bg-black rounded-[10px] inline-flex flex-col justify-center items-center gap-2.5 overflow-hidden">
        <div className="justify-start text-white text-xl font-semibold font-['Inter'] leading-8">회원가입</div>
      </button>
    </form>
  )
}

export default RegisterForm