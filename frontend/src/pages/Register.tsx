import Header from "../components/Header"
import RegisterForm from "../components/user/register/RegisterForm"
import RegisterServiceAgree from "../components/user/register/RegisterServiceAgree"

function Register() {
  return (
    <>
      <Header />
      <div className="flex-1 px-5 pb-8 pt-7  overflow-y-auto">
        <div className="mx-auto flex w-full flex-col" >
          <RegisterForm />
          <RegisterServiceAgree />
        </div>
      </div>
    </>
  )
}

export default Register
