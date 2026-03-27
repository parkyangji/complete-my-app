function Condition() {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const korDate = formatter.format(new Date());
  
  return (
    <div className="w-80 inline-flex flex-col justify-start items-center gap-11">
      <div className="text-center justify-start text-black font-['Inter']">{korDate}</div>
      <div className="self-stretch text-center justify-start text-black text-2xl font-semibold font-['Inter']">오늘의 컨디션은?</div>
      <div className="self-stretch px-5 flex flex-col justify-center items-center gap-2.5">
        <div className="justify-start text-grey text-base font-normal font-['Inter']">컨디션은 언제든지 변경할 수 있어요!</div>
      </div>
      <div className="size- flex flex-col justify-start items-start gap-5">
        <div className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">LOW</div>
        </div>
        <div className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">MID</div>
        </div>
        <div className="w-40 h-20 px-11 py-5 bg-black rounded-[10px] inline-flex justify-center items-center gap-2.5">
          <div className="justify-start text-white text-3xl font-normal font-['Inter']">HIGH</div>
        </div>
      </div>
    </div>
  )
}

export default Condition