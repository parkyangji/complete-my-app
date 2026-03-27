import { createUniqueKey } from "../../../utils/utils";

// JSX에서는 항상 객체(Props) 형태로 전달
interface GoalSetupButtonProps {
  buttons: { label: string, onClick: () => void }[]; // 여기서 string[] 타입을 정의합니다.
}

const GoalSetupButton = ({ buttons }: GoalSetupButtonProps) => {
  return (
    <div className='flex self-stretch gap-3'>
      {buttons.map((btn, index) => {
        const uniqueKey = createUniqueKey(btn.label, index);
        const isBgBlack = index/2!==0 || buttons.length === 1;
        return <button key={uniqueKey} onClick={btn.onClick} className={`flex-1 ${isBgBlack ? 'bg-black' : 'bg-white'} py-5 rounded-[10px] border-[1.5px]`}>
          <div className={`justify-start ${isBgBlack ? 'text-white' : 'text-black'} text-xl font-semibold leading-8`}>{btn.label}</div>
        </button>
      })}
    </div>
  );
};

export default GoalSetupButton ;

