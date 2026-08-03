import Header from "../components/Header";
import SuccessRecordCalendar from "../components/record/SuccessRecordCalendar";

function Record() {
  return (
    <>
      <Header title="기록 내역" />
      <section className="flex flex-1 flex-col bg-grey-bg px-5 py-6 overflow-y-auto">
        <SuccessRecordCalendar />
      </section>
    </>
  );
}

export default Record;
