// 자주 사는 물건 화면을 불러오는 동안 보여 주는 뼈대 화면 (2026-12-16 추가, docs/design.md 화면 패턴 9)
// 실제 화면과 같은 자리(더하기 칸 → 머리줄 → 한 줄 표)에 회색 면을 놓아, 다 불러와도 화면이 덜컥 움직이지 않게 해요.
// 하단 탭은 뼈대가 아니라 그대로 보여요.
export default function ItemsSkeleton() {
  return (
    <>
      {/* 더하기 칸 자리 (이름표 + 입력 칸 + 더하기 버튼) */}
      <div aria-hidden className="flex flex-col gap-2 motion-safe:animate-pulse">
        <span className="flex h-[19.5px] items-center px-1">
          <span className="h-3 w-28 rounded-full bg-paper-2" />
        </span>
        <div className="flex gap-2">
          <span className="h-13 min-w-0 flex-1 rounded-xl border border-line" />
          <span className="h-13 w-[109px] shrink-0 rounded-xl border border-line" />
        </div>
      </div>
      <div className="flex flex-col gap-2" role="status" aria-live="polite">
        <p className="row-head">
          <span>자주 사는 물건을 불러오는 중이에요…</span>
        </p>
        <ol aria-hidden className="rows motion-safe:animate-pulse">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className="row py-2">
              <span className="h-3.5 w-4 shrink-0 rounded-full bg-paper-2" />
              <span className={`h-3.5 rounded-full bg-paper-2 ${i % 3 === 0 ? "w-20" : i % 3 === 1 ? "w-14" : "w-24"}`} />
              <span className="mr-[0.625rem] ml-auto size-5 rounded-full border-[1.8px] border-ink/15" />
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
