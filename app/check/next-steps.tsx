// 점검 후 화면의 장보기 순서 (2026-12-22 사용자 결정): 물건 고르기 ─ 물건 체크 ─ 장보기 완료 + 설명 한 줄.
// 4단계 목록은 길다는 의견이 있어서 줄였어요. 자세한 설명은 처음 안내 카드(welcome-card.tsx)에서 봐요.
// 끝낸 단계 = 주색 원 + 흰 체크, 지금 할 단계 = 주색 원 + 흰 숫자 + 굵은 글자, 남은 단계 = 흰 원 + 회색 글자.
const FLOW = ["물건 고르기", "물건 체크", "장보기 완료"];

// allDone: 물건을 다 담았는지. 다 담으면 지금 할 단계가 '장보기 완료'로 넘어가요.
export default function NextSteps({ allDone }: { allDone: boolean }) {
  const now = allDone ? 2 : 1; // 이 화면은 물건 고르기를 끝낸 뒤에만 보여요

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-paper-2 px-3 py-5" aria-label="장보기 순서">
      <ol className="grid grid-cols-3">
        {FLOW.map((step, i) => {
          const done = i < now;
          const current = i === now;
          return (
            <li key={step} aria-current={current ? "step" : undefined} className="relative flex flex-col items-center gap-2">
              {/* 앞 단계와 잇는 선. 원이 선 위에 오게 원에 z-[1] (아래 고정 버튼 줄 z-10보다 낮게) */}
              {i > 0 && <span aria-hidden className={`absolute top-3 right-1/2 h-px w-full ${i <= now ? "bg-brand" : "bg-ink-3/40"}`} />}
              <span
                aria-hidden
                className={`relative z-[1] grid size-6 place-content-center rounded-full border text-[0.8125rem] font-bold ${
                  done || current ? "border-brand bg-brand text-paper" : "border-line bg-paper text-ink"
                }`}
              >
                {done ? (
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8.5l3.2 3.2L13 4.8" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className={`text-base whitespace-nowrap ${current ? "font-bold" : "text-ink-2"}`}>
                {step}
                {done && <span className="sr-only"> 끝남</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="text-center text-sm text-ink-2">끝내야 다음에 또 점검할 수 있어요.</p>
    </section>
  );
}
