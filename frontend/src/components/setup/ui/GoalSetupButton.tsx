import { createUniqueKey } from "../../../utils/utils";

// JSX에서는 항상 객체(Props) 형태로 전달
interface GoalSetupButtonProps {
  buttons: { label: string, onClick: () => void }[]; // 여기서 string[] 타입을 정의합니다.
}

const GoalSetupButton = ({ buttons }: GoalSetupButtonProps) => {
  return (
    <div className="flex self-stretch gap-3">
      {buttons.map((btn, index) => {
        const uniqueKey = createUniqueKey(btn.label, index);
        const isPrimary = buttons.length === 1 || index === buttons.length - 1;

        return (
          <button
            key={uniqueKey}
            type="button"
            onClick={btn.onClick}
            className={` ${
              isPrimary
                ? "app-submit-btn"
                : "app-submit-btn app-submit-btn-border"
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
