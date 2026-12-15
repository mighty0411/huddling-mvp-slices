// 디자인 실험실: docs/design.md에서 정한 규칙으로 그린 시안이에요.
// 실제 기능과 연결되지 않은 그림이에요. (데이터는 예시)
//
// 고른 값 9가지
// 1. 여백 보통 (가장자리 20px, 요소 사이 12px, 한 줄 52px)
// 2. 묶는 방법: 카드 바탕(면) #F3F7F8, 선 없음
// 3. 모서리: 둥글게 (카드·버튼 14px, 작은 칸 8px)
// 4. 제목·본문 크기 차이 중간 (26px / 16px)
// 5. 숫자와 단위 같은 크기
// 6. 주색: 핵심 버튼 + 선택된 것 (담음 체크는 잉크)
// 7. 보조 버튼: 테두리
// 8. 담음 표시: 체크 + 줄 긋기 (자리는 그대로)
// 9. 결과 알림: 아래 토스트
// 더 고친 곳: '처음으로' 링크 대신 하단 탭 3칸 (점검 · 장보기 목록 · 설정)

type Row = { name: string; who: "나" | "가족"; done: boolean };

const rows: Row[] = [
  { name: "우유", who: "나", done: true },
  { name: "두부", who: "나", done: true },
  { name: "대파", who: "나", done: false },
  { name: "간장", who: "나", done: false },
  { name: "참기름", who: "가족", done: false },
  { name: "바나나우유", who: "가족", done: false },
];

function Check({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={
        done
          ? "grid size-6 flex-none place-items-center rounded-[8px] bg-ink"
          : "size-6 flex-none rounded-[8px] border-2 border-ink-3 bg-paper"
      }
    >
      {done && (
        <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      )}
    </span>
  );
}

function Badge({ who }: { who: Row["who"] }) {
  return who === "가족" ? (
    <span className="rounded-[8px] bg-cyan-soft px-2 py-0.5 text-[0.8125rem] font-semibold">가족</span>
  ) : (
    <span className="rounded-[8px] bg-paper px-2 py-0.5 text-[0.8125rem] text-ink-2">나</span>
  );
}

type Tab = { label: string; icon: React.ReactNode; active?: boolean };

const iconProps = {
  viewBox: "0 0 24 24",
  className: "size-6",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const tabs: Tab[] = [
  {
    label: "점검",
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="4" width="16" height="16" rx="4" />
        <path d="M8.5 12.5l2.5 2.5 4.5-5.5" />
      </svg>
    ),
  },
  {
    label: "장보기 목록",
    active: true,
    icon: (
      <svg {...iconProps}>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth={3} />
      </svg>
    ),
  },
  {
    label: "설정",
    icon: (
      <svg {...iconProps}>
        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </svg>
    ),
  },
];

// 하단 탭: 장보는 사람 화면에만 (가족 링크 화면 /f/... 에는 넣지 않아요)
// 점검 화면에서는 숨기고 '점검 완료' 버튼만 둬요.
function BottomTabs() {
  return (
    <nav aria-label="메뉴" className="fixed inset-x-0 bottom-0 border-t border-line bg-paper/95 backdrop-blur-sm">
      <ul className="mx-auto grid max-w-md grid-cols-3 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {tabs.map((t) => (
          <li key={t.label}>
            <a
              href="#"
              aria-current={t.active ? "page" : undefined}
              className={
                t.active
                  ? "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.75rem] font-bold text-ink"
                  : "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.75rem] font-medium text-ink-3"
              }
            >
              <span className={t.active ? "grid h-8 w-14 place-items-center rounded-full bg-cyan" : "grid h-8 w-14 place-items-center"}>
                {t.icon}
              </span>
              {t.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function LabPage() {
  const doneCount = rows.filter((r) => r.done).length;
  const familyCount = rows.filter((r) => r.who === "가족").length;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-5 pt-8 pb-44">
      {/* 화면: 장보기 목록 현황 */}
      <div className="flex flex-col gap-2">
        <p className="text-[0.8125rem] font-semibold text-ink-3">시안 · 장보기 목록 현황</p>
        <h1 className="text-[1.625rem] font-bold tracking-[-0.03em]">장보기 목록</h1>
      </div>

      <div className="flex flex-col gap-3 rounded-[14px] bg-paper-2 p-5">
        <p className="text-lg font-bold">가족이 {familyCount}개를 넣었어요</p>
        <p className="text-[0.9375rem] text-ink-2">링크는 장보기를 끝낼 때까지 열려 있어요.</p>
      </div>

      <button className="h-14 rounded-[14px] bg-cyan text-[1.0625rem] font-bold text-ink active:scale-[0.98]">
        가족에게 다시 묻기
      </button>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1 text-[0.8125rem] font-semibold text-ink-3">
          <span>
            {doneCount} / {rows.length} 담음
          </span>
          <span>넣은 사람</span>
        </div>
        <ul className="flex flex-col gap-1 overflow-hidden rounded-[14px]">
          {rows.map((r) => (
            <li key={r.name} className="flex min-h-13 items-center gap-3 bg-paper-2 px-4">
              <Check done={r.done} />
              <span className={r.done ? "flex-1 text-ink-3 line-through" : "flex-1"}>{r.name}</span>
              <Badge who={r.who} />
            </li>
          ))}
        </ul>
      </section>

      <button className="h-12 rounded-[14px] border border-ink bg-paper text-[0.9375rem] font-semibold text-ink">
        장보기 완료
      </button>

      {/* 결과 알림: 아래 토스트, 하단 탭 바로 위 (시안이라 계속 보이게 둠) */}
      <div
        role="status"
        className="fixed inset-x-0 bottom-[5.75rem] mx-auto flex w-[calc(100%-40px)] max-w-[calc(28rem-40px)] items-center gap-2 rounded-[14px] bg-ink px-4 py-3.5 text-[0.9375rem] text-paper shadow-[0_12px_28px_-12px_rgb(0_17_20/0.5)]"
      >
        <svg viewBox="0 0 16 16" className="size-4 flex-none" fill="none" stroke="#02ddff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
        링크를 복사했어요
      </div>

      <BottomTabs />
    </main>
  );
}
