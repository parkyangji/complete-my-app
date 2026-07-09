import GoalSection from "./ui/GoalSection"

function GoalSetupMidStep() {
  return (
    <>
      <section className="space-y-8 pt-12 text-[#080808]">
        <h1 className="text-title font-bold leading-[1.35] tracking-[-0.03em]">
          <span className="text-brand">MID</span>는 평범한 날입니다.
        </h1>

        <p className="text-[18px] leading-[1.65] tracking-[-0.03em] text-[#111111]">
          LOW보다 조금 더 해볼 수 있는 날. <br />
          스스로에게 부담 없는 확장입니다.
        </p>
      </section>

      <div className="mt-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <GoalSection level="mid"/>
      </div>
    </>
  )
}

export default GoalSetupMidStep
