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

export default function LabPage() {
  const doneCount = rows.filter((r) => r.done).length;
  const familyCount = rows.filter((r) => r.who === "가족").length;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-5 pt-8 pb-32">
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

      <div className="flex flex-col gap-4">
        <button className="h-12 rounded-[14px] border border-ink bg-paper text-[0.9375rem] font-semibold text-ink">
          장보기 완료
        </button>
        <a href="#" className="self-start text-[0.9375rem] text-ink-2 underline underline-offset-4">
          처음으로
        </a>
      </div>

      {/* 결과 알림: 아래 토스트 (시안이라 계속 보이게 둠) */}
      <div
        role="status"
        className="fixed inset-x-0 bottom-5 mx-auto flex w-[calc(100%-40px)] max-w-[calc(28rem-40px)] items-center gap-2 rounded-[14px] bg-ink px-4 py-3.5 text-[0.9375rem] text-paper shadow-[0_12px_28px_-12px_rgb(0_17_20/0.5)]"
      >
        <svg viewBox="0 0 16 16" className="size-4 flex-none" fill="none" stroke="#02ddff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
        링크를 복사했어요
      </div>
    </main>
  );
}
