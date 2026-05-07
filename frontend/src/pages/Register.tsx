import Header from "../components/Header"
import RegisterForm from "../components/user/RegisterForm"
import RegisterServiceAgree from "../components/user/RegisterServiceAgree"

function Register() {
  return (
    <>
      <Header />
      <div className="flex-1 px-5 pb-8 pt-7">
        <div className="mx-auto flex w-full max-w-[22.5rem] flex-col">
          <RegisterForm />
          <RegisterServiceAgree />
        </div>
      </div>
    </>
  )
}

export default Register
