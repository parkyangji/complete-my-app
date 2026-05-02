import Header from "../components/Header";
import SuccessRecordCalendar from "../components/record/SuccessRecordCalendar";

function Record() {
  return (
    <>
      <Header />
      <section className="flex flex-1 flex-col bg-[#f7f8fb] px-5 py-6">
        <div className="mb-5">
          <h1 className="text-[1.35rem] font-bold text-[#080808]">기록 내역</h1>
          <p className="mt-2 text-[0.85rem] leading-5 text-[#777]">
            월별로 성공한 목표만 모아볼 수 있어요.
          </p>
        </div>
        <SuccessRecordCalendar />
      </section>
    </>
  );
}

export default Record;
