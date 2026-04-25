
function GoalSetupIntroStep() {
  return (<>
      <section className="space-y-8 pt-12 text-[#080808]">
        <h1 className="text-[1.3rem] font-bold leading-[1.35] tracking-[-0.03em]">
          이 앱은 이렇게 작동합니다.
        </h1>

        <div className="space-y-1 text-[18px] leading-[1.65] tracking-[-0.03em]">
          <p>LOW → 최소한 이것만</p>
          <p>MID → 조금 더 해보기</p>
          <p>HIGH → 몰입하는 날</p>
        </div>
      </section>

      <section className="mt-10 space-y-6 text-[17px] leading-[1.6] tracking-[-0.03em] text-[#111111]">
        <div className="flex items-start gap-3">
          <span className="pt-0.5 text-[24px] leading-none text-[#4b4b4b]">✓</span>
          <p>오늘 선택한 컨디션 목표를 전부 달성해야 성공입니다.</p>
        </div>
        <div className="flex items-start gap-3">
          <span className="pt-0.5 text-[24px] leading-none text-[#4b4b4b]">✓</span>
          <p>오늘 컨디션은 하루 안에 변경할 수 있습니다.</p>
        </div>
      </section>
    </>
  )
}

export default GoalSetupIntroStep
