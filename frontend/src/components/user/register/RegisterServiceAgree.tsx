import InputCheckbox from "../../common/InputCheckbox";
import { areAllRequiredAgreementsChecked, requiredAgreementItems } from "./registerFields";

interface RegisterServiceAgreeProps {
  checkedItems: boolean[];
  handleAllChange: () => void;
  handleItemChange: (index: number) => void;
}

function RegisterServiceAgree({
  checkedItems,
  handleAllChange,
  handleItemChange,
}: RegisterServiceAgreeProps) {
  
  const isAllChecked = areAllRequiredAgreementsChecked(checkedItems);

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
          {Object.entries(requiredAgreementItems).map(([key, item], index) => (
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
    </section>
  )
}

export default RegisterServiceAgree
