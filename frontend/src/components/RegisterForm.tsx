import { register_api } from "../api/api";
import type { LoginResult, RegisterParams } from "../api/types";
import { useAPIRequest } from "../hooks/useAPIRequest";

function RegisterForm() {
  const { request: register } = useAPIRequest<LoginResult, RegisterParams>(
    (params) => register_api(params)
  );

  async function formAction(formData : FormData){
    const data: RegisterParams = Object.fromEntries(formData) as unknown as RegisterParams;
    console.log("register form - ", data);
    await register(data);
  }

  return (
    <form action={formAction} id="register">
      <div>
        <label>
          이름 
          <input type="name" name="name" id="name" />
        </label>
      </div>
      <div>
        <label>
          이메일 
          <input type="email" name="email" id="email" />
        </label>
      </div>
      <div>
        <label>
          비밀번호 
          <input type="password" name="password" id="password" />
        </label>
      </div>
      <button>로그인</button>
    </form>
  )
}

export default RegisterForm