
function GoalSetupCompleteStep() {
  return (
  <div className="size-lf-stretch inline-flex flex-col justify-start items-start gap-2.5 overflow-hidden">
    <div className="self-stretch h-72 py-12 flex flex-col justify-center items-center gap-2.5 overflow-hidden">
      <div className="w-96 justify-start text-black text-xl font-normal font-['Inter'] leading-8">🎯 목표 설정이 완료되었습니다.<br/><br/>오늘의 컨디션을 선택하고<br/>하루를 시작해보세요.</div>
    </div>
    <div className="self-stretch flex-1 flex flex-col justify-start items-start gap-2.5 overflow-hidden">
      <div className="justify-start text-black text-base font-normal font-['Inter'] leading-6">✔ 선택한 컨디션 목표를 전부 달성해야 성공 처리됩니다.<br/>✔ 오늘 컨디션은 오늘 안에 변경할 수 있습니다.<br/>✔ 목표 수정은 설정에서 언제든 가능합니다.</div>
    </div>
  </div>
  )
}

export default GoalSetupCompleteStep