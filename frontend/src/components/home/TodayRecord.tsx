function TodayRecord() {
  return (
    <div className="w-80 inline-flex flex-col justify-start items-center gap-12">
      {/* <div className="self-stretch text-center justify-start text-black text-xl font-medium font-['Inter']">현재 기록</div> */}
      <div className="self-stretch px-5 flex flex-col justify-center items-center gap-2.5">
        <div className="justify-start text-grey text-base font-normal font-['Inter']">아직 오늘의 컨디션을 선택하지 않으셨어요!</div>
      </div>
    </div>
  )
}

export default TodayRecord