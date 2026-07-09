
import GoalSection from "./ui/GoalSection"

function GoalSetupLowStep() {
  return (
    <>
      <section className="space-y-8 pt-12 text-[#080808]">
        <h1 className="text-title font-bold leading-[1.35] tracking-[-0.03em]">
          <span className="text-brand">LOW</span>는 이런 날입니다.
        </h1>

        <p className="text-[18px] leading-[1.65] tracking-[-0.03em] text-[#111111]">
          피곤하고 의욕이 낮은 날. <br />
          그래도 무너지지 않기 위한 최소 목표입니다.
        </p>
      </section>

      <div className="mt-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <GoalSection level="low" />
        <p className="mt-auto pt-5 text-[15px] leading-[1.55] tracking-[-0.02em] text-[#111111]">
          <span className="mr-2">💡</span>
          2~3개 목표만 설정하는 것이 좋습니다.
        </p>
      </div>
    </>
  )
}

export default GoalSetupLowStep
