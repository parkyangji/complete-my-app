import GoalSection from "./ui/GoalSection"

function GoalSetupHighStep() {
  return (
  <div className="self-stretch flex-1 flex flex-col justify-start items-start gap-2.5 overflow-hidden">
    <div className="self-stretch h-72 py-12 inline-flex justify-center items-center gap-2.5 overflow-hidden">
      <div className="w-96 justify-start text-black text-xl font-normal font-['Inter'] leading-8">HIGH는 집중이 잘 되는 날입니다. 몰입하고 싶은 프로젝트, 깊이 있는 공부를 추가하세요.</div>
    </div>
    <GoalSection level="high"/>
    <div>💡 HIGH는 자주 선택하지 않아도 됩니다.</div>
  </div>
  )
}

export default GoalSetupHighStep