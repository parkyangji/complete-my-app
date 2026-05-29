import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { InputHTMLAttributes, ReactNode } from "react";

interface InputCheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  children: ReactNode;
  // ...inputProps는 “나머지 input 속성들을 전부 그대로 전달”
}

function InputCheckbox({
  id,
  children,
  ...inputProps
}: InputCheckboxProps) {
  // peer는 Tailwind CSS에서 제공하는 modifier용 클래스입니다. 역할은 “형제 요소가 내 상태를 보고 스타일을 바꿀 수 있게 해주는 표시”예요.
  return (
    <label htmlFor={id} className="flex items-center gap-2 select-none text-sm font-medium text-heading">
      <input id={id} type="checkbox" {...inputProps} />
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f2f2f2] text-[#b7b7b7] peer-checked:bg-black peer-checked:text-white">
        <FontAwesomeIcon icon={faCheck} className="text-small" />
      </span>
      {children}
    </label>
  );
}

export default InputCheckbox;
