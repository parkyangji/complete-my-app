
import GoalSection from "./ui/GoalSection"

function GoalSetupLowStep() {
  return (
    <div className="flex min-h-full flex-col pt-20 text-[#080808]">
      <section className="space-y-16">
        <h1 className="text-[28px] font-bold leading-[1.35] tracking-[-0.03em]">
          <span className="text-[#2164F3]">LOW</span>는 이런 날입니다.
        </h1>

        <p className="max-w-[12ch] text-[27px] leading-[1.55] tracking-[-0.04em] text-[#111111]">
          피곤하고 의욕이 낮은 날. 그래도 무너지지 않기 위한 최소 목표입니다.
        </p>
      </section>

      <div className="mt-16 flex flex-1 flex-col">
        <GoalSection level="low" />
        <p className="mt-auto pt-12 text-[20px] leading-[1.45] tracking-[-0.03em] text-[#111111]">
          <span className="mr-2">💡</span>
          2~3개 목표만 설정하는 것이 좋습니다.
        </p>
      </div>
    </div>
  )
}

export default GoalSetupLowStep
