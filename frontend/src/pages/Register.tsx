import { useState } from "react"
import Header from "../components/Header"
import RegisterForm from "../components/user/register/RegisterForm"
import RegisterServiceAgree from "../components/user/register/RegisterServiceAgree"
import { areAllRequiredAgreementsChecked, requiredAgreementItems } from "../components/user/register/registerFields";
import RegisterComplete from "../components/user/register/RegisterComplete";

function Register() {
  const [isRegisterComplete, setIsRegisterComplete] = useState(false);

  const initialAgreementChecks = Object.values(requiredAgreementItems).map(() => false);
  const [checkedAgreementItems, setCheckedAgreementItems] = useState<boolean[]>(
    initialAgreementChecks
  );

  const validateAgreements = () => {
    return areAllRequiredAgreementsChecked(checkedAgreementItems);
  };

  const handleAllChange = () => {
    setCheckedAgreementItems(Object.values(requiredAgreementItems).map(() => !areAllRequiredAgreementsChecked(checkedAgreementItems)));
  }

  const handleItemChange = (index: number) => {
    setCheckedAgreementItems(
      checkedAgreementItems.map((checked, itemIndex) =>
        itemIndex === index ? !checked : checked
      )
    );
  }

  // TODO : 2026.06.20 form은 최종 상단에서 모든 필드를 관리하도록 수정, 약관 동의 전체 체크 여부도 form에 포함시켜서, 유효성 검사로 관리하는 방안 고려 (현재는 onValidateAgreements 콜백으로 처리 중)
  if (isRegisterComplete) {
    return <>
      <Header />
      <RegisterComplete />
    </>
  } else {
    return (
      <>
        <Header />
        <div className="flex-1 px-5 pb-8 pt-7  overflow-y-auto">
          <div className="mx-auto flex w-full flex-col" >
            <h1 className="mb-7 text-sub-title font-bold leading-tight tracking-[-0.01em]">
              회원 가입
            </h1>
            <RegisterForm
              onValidateAgreements={validateAgreements}
              handleRegisterSuccess={() => setIsRegisterComplete(true)}
            />
            <RegisterServiceAgree
              checkedItems={checkedAgreementItems}
              handleAllChange={handleAllChange}
              handleItemChange={handleItemChange}
            />
            <button
              type="submit"
              form="register"
              className="mt-7 h-16 w-full rounded-[10px] bg-black text-title font-bold leading-8 text-white"
            >
              가입하기
            </button>
          </div>
        </div>
      </>
    )
  }
}

export default Register
