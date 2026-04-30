import { useDailyRecordGoalsStore } from "../../store/useDailyRecordGoalStore";

function PerfectionCheckSection() {
  const isSuccess = useDailyRecordGoalsStore((state) => state.dailyRecordGoals.is_success);

  return (
    <section className="mt-5 rounded-[15px] bg-white px-5 py-5">
      <h2 className="text-[1.3rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
        완벽주의 점검
      </h2>
      <p className="mt-3 text-[0.85rem] leading-normal text-[#b1b1b1]">
        나의 완벽주의 성향은 어느 정도 일까요?
      </p>

      <div className="mt-5 flex items-center gap-4">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#dedede]">
          <div className="h-full w-[72%] rounded-full bg-[#356ff6]" />
        </div>
        <span className="text-[1rem] font-bold text-[#080808]">72%</span>
      </div>

      <p className="mt-3 text-[0.95rem] font-semibold leading-normal text-[#080808]">
        {isSuccess ? "오늘도 충분히 잘 해내고 있어요!" : "어느정도 스트레스를 받아요!"}
      </p>
    </section>
  );
}

export default PerfectionCheckSection;
