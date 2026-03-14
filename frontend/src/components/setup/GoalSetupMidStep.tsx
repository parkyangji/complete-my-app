import { faClose } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"

function GoalSetupMidStep() {
  return (
  <div className="self-stretch flex-1 flex flex-col justify-start items-start gap-2.5 overflow-hidden">
    <div className="self-stretch h-72 py-12 inline-flex justify-center items-center gap-2.5 overflow-hidden">
      <div className="w-96 justify-start text-black text-xl font-normal font-['Inter'] leading-8">MID는 평범한 날입니다. LOW보다 조금 더 해볼 수 있는 날. 스스로에게 부담 없는 확장입니다.</div>
    </div>
    <div className="self-stretch flex flex-col justify-start items-start gap-2.5">
      <div className="self-stretch h-14 bg-white inline-flex justify-start items-start gap-2.5">
        <div className="flex-1 self-stretch relative rounded-[10px] border border-stone-500" />
        <div className="self-stretch px-5 py-3.5 bg-black rounded-[10px] flex justify-center items-center gap-2.5 overflow-hidden">
          <div className="justify-start text-white text-xl font-semibold font-['Inter'] leading-8">추가</div>
        </div>
      </div>
    </div>
    <div className="w-72 flex-1 flex flex-col justify-start items-start gap-2.5">
      <div className="self-stretch px-5 py-2.5 inline-flex justify-start items-center gap-2.5 overflow-hidden">
        <div className="flex-1 justify-start text-black text-base font-normal font-['Inter'] leading-6">책 읽기</div>
        <FontAwesomeIcon icon={faClose} />
      </div>
      <div className="self-stretch px-5 py-2.5 inline-flex justify-start items-center gap-2.5 overflow-hidden">
        <div className="flex-1 justify-start text-black text-base font-normal font-['Inter'] leading-6">전화 영어 1회</div>
        <FontAwesomeIcon icon={faClose} />
      </div>
    </div>
  </div>
  )
}

export default GoalSetupMidStep