import { useState } from "react";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const agreementItems = [
  "[필수] 서비스 이용약관 동의",
  "[필수] 개인정보 수집 및 이용 동의",
  "[필수] 만 14세 이상입니다.",
]

function RegisterServiceAgree() {
  const [checkedItems, setCheckedItems] = useState<boolean[]>(
    agreementItems.map(() => false)
  );
  const isAllChecked = checkedItems.every(Boolean);

  const handleAllChange = () => {
    setCheckedItems(agreementItems.map(() => !isAllChecked));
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
      <h2 className="text-title font-bold leading-tight tracking-[-0.01em]">
        약관 동의
      </h2>
      <div className="flex flex-col">
        <label className="flex min-h-12 items-center gap-4 text-description font-bold leading-6">
          <input
            type="checkbox"
            checked={isAllChecked}
            onChange={handleAllChange}
            className="peer sr-only"
          />
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f2f2f2] text-[#b7b7b7] peer-checked:bg-black peer-checked:text-white">
            <FontAwesomeIcon icon={faCheck} className="text-[0.875rem]" />
          </span>
          필수 약관 전체 동의
        </label>
        <div className="my-3 h-px w-full bg-[#dddddd]" />
        <div className="flex flex-col gap-2">
          {agreementItems.map((item, index) => (
            <label
              key={item}
              className="flex min-h-10 items-center gap-4 text-description font-bold leading-6 text-[#080808]"
            >
              <input
                type="checkbox"
                name="terms"
                value={item}
                checked={checkedItems[index]}
                onChange={() => handleItemChange(index)}
                form="register"
                className="peer sr-only"
              />
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f2f2f2] text-[#b7b7b7] peer-checked:bg-black peer-checked:text-white">
                <FontAwesomeIcon icon={faCheck} className="text-[0.875rem]" />
              </span>
              <span>{item}</span>
            </label>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        className="mt-3 h-[4rem] w-full rounded-[10px] bg-black text-[1.625rem] font-bold leading-8 text-white"
      >
        가입하기
      </button>
    </section>
  )
}

export default RegisterServiceAgree
