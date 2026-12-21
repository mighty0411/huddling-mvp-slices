import { PAGE_HINTS } from "@/app/page-hints";

// 점검 화면을 불러오는 동안 보여 주는 뼈대 화면 (2026-12-16 추가, docs/design.md 화면 패턴 9)
// '물건 고르는 화면'(check-form.tsx)과 같은 모양이에요: 안내 문구 → 2칸 물건 칸 → 안내 한 줄 → 점검 완료 버튼 자리.
// 이미 점검한 날에는 요약 화면이 나와서 모양이 바뀌어요. 장보기 전 점검이 이 화면의 본래 일이라 고르는 화면에 맞췄어요 (2026-12-16 결정).
// 천천히 옅어졌다 진해지는 움직임만 써요. '움직임 줄이기'를 켠 휴대폰에서는 멈춰 있어요.
// showHint: 점검 화면은 할 일 한 줄을 여기서 보여 줘요. 더 고르기(/list/add)는 화면에 이미 있어서 false로 불러요.
export default function CheckSkeleton({ showHint = true }: { showHint?: boolean }) {
  return (
    // 하단 탭은 불러오는 동안에도 그대로 보여요 (2026-12-16 결정). 탭은 물건 고르는 화면이 나올 때만 숨어요.
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      {/* 할 일 한 줄은 불러오기 전에도 그대로 보여요. 그 아래 '자주 사는 물건 더하기·빼기' 링크 자리 (2026-12-20) */}
      <div className="flex flex-col items-start gap-1">
        {showHint && <p className="page-hint">{PAGE_HINTS.check}</p>}
        <span className="flex min-h-11 items-center">
          <span aria-hidden className="h-3.5 w-28 rounded-full bg-paper-2 motion-safe:animate-pulse" />
        </span>
        <span className="sr-only">자주 사는 물건을 불러오는 중이에요…</span>
      </div>
      <div aria-hidden className="flex flex-col gap-4 motion-safe:animate-pulse">
        <ul className="grid grid-cols-2 gap-2">
          {Array.from({ length: 12 }, (_, i) => (
            <li key={i} className="flex min-h-13 items-center gap-2.5 rounded-xl border border-line bg-paper px-3.5">
              {/* 실제 체크 칸처럼 테두리만 있는 네모 */}
              <span className="size-7 shrink-0 rounded-lg border-2 border-ink/15" />
              <span className={`h-3.5 rounded-full bg-paper-2 ${i % 3 === 0 ? "w-16" : i % 3 === 1 ? "w-12" : "w-20"}`} />
            </li>
          ))}
        </ul>
        {/* 안내 문구(휴대폰에서 두 줄). '자주 사는 물건 더하기·빼기' 링크 자리는 맨 위로 옮겼어요 (2026-12-20) */}
        <div className="flex flex-col gap-2.5 py-0.5">
          <span className="h-3.5 w-full rounded-full bg-paper-2" />
          <span className="h-3.5 w-16 rounded-full bg-paper-2" />
        </div>
        {/* 점검 완료 버튼 자리 (실제처럼 화면 아래에 붙어 있어요) */}
        <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-paper from-70% to-paper/0 px-5 pt-6 pb-4">
          <div className="h-14 rounded-xl bg-paper-2" />
        </div>
      </div>
    </div>
  );
}
