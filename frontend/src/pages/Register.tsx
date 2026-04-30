import Header from "../components/Header"
import RegisterForm from "../components/user/RegisterForm"

function Register() {
  return (
    <>
      <Header />
      <div className="flex-1 flex justify-center">
        <RegisterForm />
      </div>
    </>
  )
}

export default Register