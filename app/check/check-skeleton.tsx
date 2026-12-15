// 점검 화면을 불러오는 동안 보여 주는 뼈대 화면 (2026-12-16 추가)
// 실제 점검 화면과 같은 자리에 회색 면을 놓아, 다 불러와도 화면이 덜컥 움직이지 않게 해요.
// 천천히 옅어졌다 진해지는 움직임만 써요. '움직임 줄이기'를 켠 휴대폰에서는 멈춰 있어요.
export default function CheckSkeleton() {
  return (
    // data-hide-tabs: 물건 고르는 화면처럼 하단 탭을 숨겨서, 다 불러왔을 때 탭이 깜빡이지 않게 해요.
    <div className="flex flex-col gap-5" data-hide-tabs role="status" aria-live="polite">
      <p className="lead">자주 사는 물건을 불러오는 중이에요…</p>
      <ul aria-hidden className="grid grid-cols-2 gap-2 motion-safe:animate-pulse">
        {Array.from({ length: 12 }, (_, i) => (
          <li key={i} className="flex min-h-13 items-center gap-2 rounded-xl border border-line px-3.5">
            <span className="size-5 shrink-0 rounded-md bg-paper-2" />
            <span className={`h-3.5 rounded-full bg-paper-2 ${i % 3 === 0 ? "w-16" : i % 3 === 1 ? "w-12" : "w-20"}`} />
          </li>
        ))}
      </ul>
    </div>
  );
}
