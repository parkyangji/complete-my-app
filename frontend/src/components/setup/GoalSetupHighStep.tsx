import GoalSection from "./ui/GoalSection"

function GoalSetupHighStep() {
  return (
    <>
      <section className="space-y-8 pt-12 text-[#080808]">
        <h1 className="text-title font-bold leading-[1.35] tracking-[-0.03em]">
          <span className="text-brand">HIGH</span>는 집중이 잘 되는 날입니다.
        </h1>

        <p className="text-[18px] leading-[1.65] tracking-[-0.03em] text-[#111111]">
          몰입하고 싶은 프로젝트, <br />
          깊이 있는 공부를 추가하세요.
        </p>
      </section>

      <div className="mt-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <GoalSection level="high"/>
        <p className="mt-auto pt-5 text-[15px] leading-[1.55] tracking-[-0.02em] text-[#111111]">
          <span className="mr-2">💡</span>
          HIGH는 자주 선택하지 않아도 됩니다.
        </p>
      </div>
    </>
  )
}

export default GoalSetupHighStep
