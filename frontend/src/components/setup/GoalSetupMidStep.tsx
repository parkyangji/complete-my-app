import GoalSection from "./ui/GoalSection"

function GoalSetupMidStep() {
  return (
    <div className="flex min-h-full flex-col pt-20 text-[#080808]">
      <section className="space-y-16">
        <h1 className="text-[28px] font-bold leading-[1.35] tracking-[-0.03em]">
          <span className="text-[#2164F3]">MID</span>는 평범한 날입니다.
        </h1>

        <p className="max-w-[13ch] text-[27px] leading-[1.55] tracking-[-0.04em] text-[#111111]">
          LOW보다 조금 더 해볼 수 있는 날. 스스로에게 부담 없는 확장입니다.
        </p>
      </section>

      <div className="mt-16 flex flex-1 flex-col">
        <GoalSection level="mid"/>
      </div>
    </div>
  )
}

export default GoalSetupMidStep
