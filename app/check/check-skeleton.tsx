import { PAGE_HINTS } from "@/app/page-hints";

// 점검 화면을 불러오는 동안 보여 주는 뼈대 화면 (2026-12-16 추가, docs/design.md 화면 패턴 9)
// '물건 고르는 화면'(check-form.tsx)과 같은 모양이에요: 할 일 한 줄 → 연필 링크 → 2칸 물건 칸 → 회색 안내 칸 → 점검 완료 버튼 자리.
// 2026-12-21 지금 디자인에 맞춤: 물건 칸 56px · 동그라미 체크 · 28px 물건 그림 자리 · '목록에 없는 물건' 회색 안내 칸.
// 이미 점검한 날에는 요약 화면이 나와서 모양이 바뀌어요. 장보기 전 점검이 이 화면의 본래 일이라 고르는 화면에 맞췄어요 (2026-12-16 결정).
// 천천히 옅어졌다 진해지는 움직임만 써요. '움직임 줄이기'를 켠 휴대폰에서는 멈춰 있어요.
// showHint: 점검 화면은 할 일 한 줄·링크·안내 칸을 여기서 보여 줘요. 더 고르기(/list/add)는 그 화면에 없어서 false로 불러요.
// showTripCard: 점검 화면(/check)만 맨 위 '다음 장보기' 카드 자리를 보여 줘요 (2026-12-21 사용자 요청: 다 불러올 때 목록이 밀리지 않게).
//   처음 화면(/)은 새로 온 사람이라 카드가 없어서 false예요.
export default function CheckSkeleton({ showHint = true, showTripCard = false }: { showHint?: boolean; showTripCard?: boolean }) {
  return (
    // 하단 탭은 불러오는 동안에도 그대로 보여요 (2026-12-16 결정). 탭은 물건 고르는 화면이 나올 때만 숨어요.
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">자주 사는 물건을 불러오는 중이에요…</span>
      {/* 점검 화면(/check)만 맨 위 진행 막대 자리 (next-steps.tsx와 같은 크기: 8px 막대 → 8px → 14px 글자) */}
      {showTripCard && (
        <div aria-hidden className="-mt-4 mb-3 flex flex-col gap-2 motion-safe:animate-pulse">
          <span className="h-2 rounded-full bg-paper-2" />
          <span className="flex h-5 items-center justify-between">
            <span className="h-3.5 w-14 rounded-full bg-paper-2" />
            <span className="h-3.5 w-20 rounded-full bg-paper-2" />
          </span>
        </div>
      )}
      {showTripCard && (
        // '다음 장보기' 카드 자리 (next-trip-card.tsx와 같은 크기: 작은 제목 → 20px 날짜 + 배지 → 지난번 한 줄). 아래 32px 띄움
        <div aria-hidden className="panel mb-3 gap-4 motion-safe:animate-pulse">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="flex h-5 items-center"><span className="h-3 w-16 rounded-full bg-line/70" /></span>
              <span className="flex h-7 items-center"><span className="h-5 w-52 rounded-full bg-line/70" /></span>
            </div>
            <span className="mt-0.5 h-6 w-12 rounded-full bg-line/70" />
          </div>
          <span className="flex h-5 items-center"><span className="h-3.5 w-56 max-w-full rounded-full bg-line/70" /></span>
        </div>
      )}
      {showHint && (
        // 할 일 한 줄은 불러오기 전에도 그대로 보여요. 그 아래 '자주 사는 물건 더하기·빼기' 링크 자리 (연필 + 글자)
        <div className="flex flex-col items-start gap-1">
          <p className="page-hint">{PAGE_HINTS.check}</p>
          <span aria-hidden className="flex min-h-11 items-center gap-1 motion-safe:animate-pulse">
            <span className="size-4 rounded bg-paper-2" />
            <span className="h-3.5 w-40 rounded-full bg-paper-2" />
          </span>
        </div>
      )}
      <div aria-hidden className="flex flex-col gap-4 motion-safe:animate-pulse">
        <ul className="grid grid-cols-2 gap-2">
          {Array.from({ length: 12 }, (_, i) => (
            // 실제 물건 칸과 같은 56px 흰 칸 + 회색 동그라미 체크 + 물건 그림 자리
            <li key={i} className="flex min-h-14 items-center gap-2 rounded-xl border border-line bg-paper px-3">
              <span className="size-7 shrink-0 rounded-full border-2 border-line" />
              <span className="size-7 shrink-0 rounded-full bg-paper-2" />
              <span className={`h-3.5 rounded-full bg-paper-2 ${i % 3 === 0 ? "w-12" : i % 3 === 1 ? "w-9" : "w-14"}`} />
            </li>
          ))}
        </ul>
        {showHint && (
          // '목록에 없는 물건이 있나요?' 회색 안내 칸 자리 (2026-12-21)
          <div className="flex items-start gap-3 rounded-xl bg-paper-2 p-4">
            <span className="size-5 shrink-0 rounded bg-line/70" />
            <span className="flex flex-1 flex-col gap-2 py-1">
              <span className="h-4 w-44 rounded-full bg-line/70" />
              <span className="h-3.5 w-56 max-w-full rounded-full bg-line/70" />
            </span>
          </div>
        )}
        {/* 점검 완료 버튼 자리 (실제처럼 화면 아래에 붙어 있어요) */}
        <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-paper from-70% to-paper/0 px-5 pt-6 pb-4">
          <div className="h-14 rounded-xl bg-paper-2" />
        </div>
      </div>
    </div>
  );
}
