
import GoalSection from "./ui/GoalSection"

function GoalSetupLowStep() {

  return (
  <div className="self-stretch flex-1 flex flex-col justify-start items-start gap-2.5 overflow-hidden">
    <div className="self-stretch h-72 py-12 inline-flex justify-center items-center gap-2.5 overflow-hidden">
      <div className="w-96 justify-start text-black text-xl font-normal font-['Inter'] leading-8">LOW는 이런 날입니다. 
        피곤하고 의욕이 낮은 날.</div>
    </div>
    <GoalSection level="low" />
    <div>💡 2~3개 목표만 설정하는 것이 좋습니다.</div>
  </div>
  )
}

export default GoalSetupLowStep