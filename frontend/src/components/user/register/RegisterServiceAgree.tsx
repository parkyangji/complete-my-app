import { useState } from "react";
import InputCheckbox from "../../common/InputCheckbox";

const agreementItems = {
  'service-agreement' : "[필수] 서비스 이용약관 동의",
  'privacy-agreement' : "[필수] 개인정보 수집 및 이용 동의",
  'age-agreement' : "[필수] 만 14세 이상입니다.",
}

function RegisterServiceAgree() {
  const [checkedItems, setCheckedItems] = useState<boolean[]>(
    Object.values(agreementItems).map(() => false)
  );
  const isAllChecked = checkedItems.every(Boolean);

  const handleAllChange = () => {
    setCheckedItems(Object.values(agreementItems).map(() => !isAllChecked));
  }

  const handleItemChange = (index: number) => {
    setCheckedItems((currentItems) =>
      currentItems.map((checked, itemIndex) =>
        itemIndex === index ? !checked : checked
      )
    );
  }

  const handleSubmit = () => {
    if (!isAllChecked) {
      alert("필수 약관에 모두 동의해 주세요.");
      return;
    }

    const form = document.getElementById("register") as HTMLFormElement | null;
    form?.requestSubmit();
  }

  return (
    <section className="flex w-full flex-col gap-7 pt-7">
      <h2 className="text-subtitle font-bold leading-tight tracking-[-0.01em]">
        약관 동의
      </h2>
      <div className="flex flex-col">
        <div className="flex items-center mb-4">
          <InputCheckbox
            id="all-agreements"
            value=""
            name="terms"
            checked={isAllChecked}
            onChange={handleAllChange}
            className="hidden peer"
          >
            필수 약관 전체 동의
          </InputCheckbox>
        </div>
        <div className="my-3 h-px w-full bg-[#dddddd]" />
        <div className="flex flex-col gap-5">
          {Object.entries(agreementItems).map(([key, item], index) => (
            <InputCheckbox
              key={key}
              id={key}
              value=""
              name="terms"
              checked={checkedItems[index]}
              onChange={() => handleItemChange(index)}
              className="hidden peer"
            >
              {item}
            </InputCheckbox>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        className="mt-3 h-16 w-full rounded-[10px] bg-black text-title font-bold leading-8 text-white"
      >
        가입하기
      </button>
    </section>
  )
}

export default RegisterServiceAgree
