import GoalSection from "./ui/GoalSection"

function GoalSetupHighStep() {
  return (
    <div className="flex min-h-full flex-col pt-20 text-[#080808]">
      <section className="space-y-16">
        <h1 className="text-[28px] font-bold leading-[1.35] tracking-[-0.03em]">
          <span className="text-[#2164F3]">HIGH</span>는 집중이 잘 되는 날입니다.
        </h1>

        <p className="max-w-[13ch] text-[27px] leading-[1.55] tracking-[-0.04em] text-[#111111]">
          몰입하고 싶은 프로젝트, 깊이 있는 공부를 추가하세요.
        </p>
      </section>

      <div className="mt-16 flex flex-1 flex-col">
        <GoalSection level="high"/>
        <p className="mt-auto pt-12 text-[20px] leading-[1.45] tracking-[-0.03em] text-[#111111]">
          <span className="mr-2">💡</span>
          HIGH는 자주 선택하지 않아도 됩니다.
        </p>
      </div>
    </div>
  )
}

export default GoalSetupHighStep
