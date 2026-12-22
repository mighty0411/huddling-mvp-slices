// 장보기 목록을 불러오는 동안 보여 주는 뼈대 화면 (2026-12-16 추가, docs/design.md 화면 패턴 9)
// 실제 화면과 같은 순서(가족에게 묻기 → 머리줄 → 한 줄 표)로 회색 면을 놓아, 다 불러와도 화면이 덜컥 움직이지 않게 해요.
// 헤더와 하단 탭은 뼈대가 아니라 그대로 보여요.
import { PAGE_HINTS } from "../page-hints";

export default function ListSkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      {/* 할 일 한 줄은 불러오기 전에도 그대로 보여요 */}
      <div className="page-head">
        <p className="page-hint">{PAGE_HINTS.list}</p>
      </div>
      {/* 가족에게 묻기 카드 자리 (실제와 같은 높이) */}
      <div aria-hidden className="flex h-28 items-center justify-between rounded-2xl bg-paper p-5 motion-safe:animate-pulse">
        <span className="flex flex-col gap-2">
          <span className="h-4 w-44 rounded-full bg-paper-2" />
          <span className="h-3.5 w-36 rounded-full bg-paper-2" />
        </span>
        <span className="size-12 rounded-full bg-paper-2" />
      </div>
      <div className="flex flex-col gap-2">
        <p className="row-head">
          <span>장보기 목록을 불러오는 중이에요…</span>
        </p>
        <ol aria-hidden className="rows rows-plain motion-safe:animate-pulse">
          {Array.from({ length: 5 }, (_, i) => (
            <li key={i} className="row">
              <span className="size-6 shrink-0 rounded-md bg-paper-2" />
              <span className={`h-3.5 rounded-full bg-paper-2 ${i % 3 === 0 ? "w-20" : i % 3 === 1 ? "w-14" : "w-24"}`} />
              <span className="ml-auto h-5 w-8 rounded-full bg-paper-2" />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
