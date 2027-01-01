import { useEffect, useRef, useState } from "react";

export type AppGuideProps = {
  mode: "onboarding" | "preview";
  onComplete: () => void;
  onSkip: () => void;
};

const steps = [
  {
    label: "오늘의 컨디션",
    title: "매일 같지 않아도 괜찮아요",
    description: "조금 지친 날도, 의욕이 넘치는 날도.\n오늘의 나에게 맞는 컨디션을 선택해요.",
    note: "잘해야 한다는 부담은 내려두고, 오늘 할 수 있는 만큼만.",
  },
  {
    label: "나에게 맞는 목표",
    title: "작게 시작해도 충분해요",
    description: "LOW · MID · HIGH에 맞춰 목표를 준비해요.\n그날 선택한 컨디션의 목표를 실천하면 돼요.",
    note: "누군가의 기준 대신, 내가 해낼 수 있는 목표를 정해요.",
  },
  {
    label: "차곡차곡 쌓이는 기록",
    title: "해낸 하루를 모아봐요",
    description: "목표를 하나씩 체크하고, 작은 성취를 남겨요.\n선택한 컨디션의 목표를 모두 해내면 오늘도 성공!",
    note: "완벽한 하루보다, 나에게 맞는 하루를 쌓아가요.",
  },
];

const levels = [
  { label: "LOW", condition: "가볍게 시작하는 날", goal: "책 1쪽 읽기" },
  { label: "MID", condition: "조금 더 해보는 날", goal: "책 10쪽 읽기" },
  { label: "HIGH", condition: "충분히 몰입하는 날", goal: "책 30쪽 읽기" },
];

/**
 * 컨디션별 선택과 목표의 차이를 실제 입력 없이 예시 카드로 보여준다.
 */
function ConditionExample({ showGoals }: { showGoals: boolean }) {
  return (
    <div className="rounded-[24px] bg-grey-bg p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-description font-bold">
          {showGoals ? "나의 독서 목표" : "오늘의 나는 어떤가요?"}
        </p>
        <span className="text-small text-grey-dark">예시</span>
      </div>
      <ul className="space-y-3">
        {levels.map((level) => (
          <li
            key={level.label}
            className={`flex items-center gap-3 rounded-card border px-4 py-4 ${
              level.label === "MID"
                ? "border-brand bg-white"
                : "border-transparent bg-white"
            }`}
          >
            <span className="w-11 shrink-0 text-description font-extrabold text-brand">
              {level.label}
            </span>
            <span className="flex-1 text-description font-medium">
              {showGoals ? level.goal : level.condition}
            </span>
            {level.label === "MID" && (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-small font-bold text-white">
                <span aria-hidden="true">✓</span>
                <span className="sr-only">선택한 컨디션</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-small leading-relaxed text-grey-dark">
        {showGoals ? "같은 독서도, 컨디션에 따라 다르게." : "오늘은 MID, 조금 더 해볼까요?"}
      </p>
    </div>
  );
}

/**
 * 선택한 컨디션의 목표를 모두 달성한 하루의 기록 예시를 보여준다.
 */
function RecordExample() {
  return (
    <div className="rounded-[24px] bg-grey-bg p-5">
      <div className="rounded-card bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-description font-bold">오늘의 목표</p>
          <span className="rounded-full bg-sub-brand px-3 py-1 text-small font-bold text-brand">
            MID · 예시
          </span>
        </div>
        <ul className="mt-5 space-y-4">
          {["책 10쪽 읽기", "산책 15분 하기", "하루 한 줄 남기기"].map((goal) => (
            <li key={goal} className="flex items-center gap-3 text-description">
              <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-brand font-bold text-white">
                ✓
              </span>
              <span>{goal}<span className="sr-only"> 완료</span></span>
            </li>
          ))}
        </ul>
        <div className="mt-6 border-t border-grey-bg pt-4">
          <p className="text-small text-grey-dark">3개 중 3개 완료</p>
          <p className="mt-1 text-sub-title font-bold text-brand">오늘도 해냈어요!</p>
        </div>
      </div>
      <p className="mt-4 text-center text-small leading-relaxed text-grey-dark">
        쌓인 성취는 기록 화면에서 다시 볼 수 있어요.
      </p>
    </div>
  );
}

/**
 * 세 단계 이용 가이드를 표시하고 완료와 건너뛰기 처리를 부모에게 전달한다.
 */
export default function AppGuide({ mode, onComplete, onSkip }: AppGuideProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const step = steps[stepIndex];
  const isLastStep = stepIndex === steps.length - 1;

  /**
   * 단계가 바뀌면 본문을 위로 되돌리고 새 제목으로 키보드 초점을 옮긴다.
   */
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  /**
   * 다음 단계로 이동하거나 마지막 단계의 완료 동작을 부모에게 전달한다.
   */
  function handleNext() {
    if (isLastStep) {
      onComplete();
      return;
    }
    setStepIndex(stepIndex + 1);
  }

  /**
   * 이전 버튼을 사용할 수 있는 단계에서 앞 단계로 이동한다.
   */
  function handlePrevious() {
    setStepIndex(stepIndex - 1);
  }

  return (
    <section aria-label="앱 이용 가이드" className="mx-auto flex h-full min-h-0 w-full max-w-md flex-1 flex-col break-keep bg-white text-left">
      <header className="flex shrink-0 items-center justify-between gap-4 px-6 pb-3 pt-5">
        <p className="text-description font-bold">완벽주의 <span className="font-normal text-grey-dark">이용 가이드</span></p>
        <button
          type="button"
          onClick={onSkip}
          className="min-h-11 rounded-lg px-2 text-description text-grey-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {mode === "onboarding" ? "건너뛰기" : "닫기"}
        </button>
      </header>

      <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-4">
        <div className="mb-7 flex items-center gap-2" aria-label={`전체 ${steps.length}단계 중 ${stepIndex + 1}단계`}>
          {steps.map((item, index) => (
            <span key={item.label} aria-hidden="true" className={`h-1 flex-1 rounded-full ${index <= stepIndex ? "bg-brand" : "bg-grey-bg"}`} />
          ))}
          <span aria-hidden="true" className="ml-2 text-small tabular-nums text-grey-dark">{stepIndex + 1} / {steps.length}</span>
        </div>

        <p className="text-description font-bold text-brand">{step.label}</p>
        <h1 ref={headingRef} tabIndex={-1} className="mt-3 text-[1.75rem] font-extrabold leading-snug tracking-[-0.04em] outline-none">
          {step.title}
        </h1>
        <p className="mt-4 whitespace-pre-line text-description leading-7 text-grey-dark">{step.description}</p>

        <div className="mt-8">
          {stepIndex === 2 ? <RecordExample /> : <ConditionExample showGoals={stepIndex === 1} />}
        </div>
        <p className="mx-auto mt-6 max-w-72 text-center text-description leading-6 text-grey-dark">{step.note}</p>
      </div>

      <footer className="flex shrink-0 gap-3 border-t border-grey-bg bg-white px-6 pb-6 pt-4">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={handlePrevious}
          className="min-h-14 rounded-[10px] border border-grey-bg px-5 text-body font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:text-grey disabled:opacity-50"
        >
          이전
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="min-h-14 flex-1 rounded-[10px] bg-brand px-4 py-4 text-body font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {isLastStep ? (mode === "onboarding" ? "첫 목표 설정하기" : "닫기") : "다음"}
        </button>
      </footer>
    </section>
  );
}
