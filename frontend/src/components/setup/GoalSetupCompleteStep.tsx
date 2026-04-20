
function GoalSetupCompleteStep() {
  return (
    <>
      <section className="space-y-8 pt-12 text-[#080808]">
        <h1 className="text-[1.3rem] font-bold leading-[1.35] tracking-[-0.03em]">
          목표 설정이 완료되었습니다.
        </h1>

        <p className="text-[18px] leading-[1.65] tracking-[-0.03em] text-[#111111]">
          오늘의 컨디션을 선택하고 <br />
          하루를 시작해보세요.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-[17px] leading-[1.6] tracking-[-0.03em] text-[#111111]">
        <div className="flex items-start gap-3">
          <span className="pt-0.5 text-[24px] leading-none text-[#4b4b4b]">✓</span>
          <p>선택한 컨디션 목표를 전부 달성해야 성공 처리됩니다.</p>
        </div>
        <div className="flex items-start gap-3">
          <span className="pt-0.5 text-[24px] leading-none text-[#4b4b4b]">✓</span>
          <p>오늘 컨디션은 오늘 안에 변경할 수 있습니다.</p>
        </div>
        <div className="flex items-start gap-3">
          <span className="pt-0.5 text-[24px] leading-none text-[#4b4b4b]">✓</span>
          <p>목표 수정은 설정에서 언제든 가능합니다.</p>
        </div>
      </section>
    </>
  )
}

export default GoalSetupCompleteStep
