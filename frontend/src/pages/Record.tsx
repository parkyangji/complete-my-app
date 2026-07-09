import Header from "../components/Header";
import SuccessRecordCalendar from "../components/record/SuccessRecordCalendar";
import TitleHeader from "../components/TitleHeader";

function Record() {
  return (
    <>
      <Header />
      <TitleHeader title="기록 내역" description="월별로 성공한 목표만 모아볼 수 있어요." />
      <section className="flex flex-1 flex-col bg-grey-bg px-5 py-6 overflow-y-auto">
        <SuccessRecordCalendar />
      </section>
    </>
  );
}

export default Record;
