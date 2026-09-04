interface GoalSuccessCheckbosProps {
  isSuccess: boolean;
  goal_title: string
}

function GoalSuccessCheckbox({ isSuccess, goal_title }: GoalSuccessCheckbosProps) {
  return (
    <>
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-[3px] border-2 text-[0.875rem] font-bold ${
          isSuccess
            ? "border-[#d7d7d7] bg-white text-[#d7d7d7]"
            : "border-[#2d2d2d] bg-white text-transparent"
        }`}
      >
        ✓
      </span>
      <span className={`text-body font-semibold leading-normal tracking-[-0.02em] ${
          isSuccess ? "text-[#cdcdcd] line-through" : "text-[#080808]"
        }`}
      >
        {goal_title}
      </span> 
    </>   
  );
}

export default GoalSuccessCheckbox;
