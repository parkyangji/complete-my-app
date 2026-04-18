import { createUniqueKey } from "../../../utils/utils";

// JSX에서는 항상 객체(Props) 형태로 전달
interface GoalSetupButtonProps {
  buttons: { label: string, onClick: () => void }[]; // 여기서 string[] 타입을 정의합니다.
}

const GoalSetupButton = ({ buttons }: GoalSetupButtonProps) => {
  return (
    <div className="flex self-stretch gap-5">
      {buttons.map((btn, index) => {
        const uniqueKey = createUniqueKey(btn.label, index);
        const isPrimary = buttons.length === 1 || index === buttons.length - 1;

        return (
          <button
            key={uniqueKey}
            type="button"
            onClick={btn.onClick}
            className={`flex-1 rounded-[22px] border-2 py-7 text-[30px] font-bold leading-none tracking-[-0.03em] transition ${
              isPrimary
                ? "border-black bg-black text-white hover:bg-[#1b1b1b]"
                : "border-black bg-white text-black hover:bg-neutral-50"
            }`}
          >
            {btn.label}
          </button>
        )
      })}
    </div>
  );
};

export default GoalSetupButton ;
