// 자주 사는 물건 화면을 불러오는 동안 보여 주는 뼈대 화면 (2026-12-16 추가, docs/design.md 화면 패턴 9)
// 실제 화면과 같은 자리(머리줄 → 한 줄 표)에 회색 면을 놓아, 다 불러와도 화면이 덜컥 움직이지 않게 해요.
// 맨 위 '← 설정' 링크와 하단 탭은 뼈대가 아니라 그대로 보여요.
export default function ItemsSkeleton() {
  return (
    <div className="flex flex-col gap-2" role="status" aria-live="polite">
      <p className="row-head">
        <span>자주 사는 물건을 불러오는 중이에요…</span>
      </p>
      <ol aria-hidden className="rows motion-safe:animate-pulse">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="row py-2">
            <span className="h-3.5 w-4 shrink-0 rounded-full bg-paper-2" />
            <span className={`h-3.5 rounded-full bg-paper-2 ${i % 3 === 0 ? "w-20" : i % 3 === 1 ? "w-14" : "w-24"}`} />
            <span className="ml-auto h-3.5 w-8 rounded-full bg-paper-2" />
          </li>
        ))}
      </ol>
    </div>
  );
}
