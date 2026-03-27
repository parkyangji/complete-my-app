import GoalSection from "./ui/GoalSection"

function GoalSetupMidStep() {
  return (
  <div className="self-stretch flex-1 flex flex-col justify-start items-start gap-2.5 overflow-hidden">
    <div className="self-stretch h-72 py-12 inline-flex justify-center items-center gap-2.5 overflow-hidden">
      <div className="w-96 justify-start text-black text-xl font-normal font-['Inter'] leading-8">MID는 평범한 날입니다. LOW보다 조금 더 해볼 수 있는 날. 스스로에게 부담 없는 확장입니다.</div>
    </div>
    <GoalSection level="mid"/>
  </div>
  )
}

export default GoalSetupMidStep