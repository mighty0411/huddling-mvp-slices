"use client";
// S5. 훑기 화면: 누르면 고르고, 다시 누르면 풀어요. 처음엔 모두 선택 안 된 상태예요 (D10).
import { useActionState, useState } from "react";
import { completeCheck } from "./actions";
import ItemArt from "../item-art";

type Item = { id: string; name: string };

export default function CheckForm({ items }: { items: Item[] }) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [state, action, pending] = useActionState(completeCheck, null);

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <ul className="grid grid-cols-2 gap-2">
        {items.map((item) => {
          const on = picked.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(item.id)}
                // 2026-12-21 무드보드(세탁 카드): 칸은 늘 흰 카드. 고르면 주색 테두리(2px)로만 표시해요.
                // 2026-12-22 사용자 요청: 회색 바탕이라 안 고른 칸은 테두리 없음
                className={`flex min-h-14 w-full items-center gap-2 rounded-xl border px-3 text-left font-medium transition-colors ${
                  on ? "border-brand bg-paper text-ink ring-1 ring-brand" : "border-transparent bg-paper hover:border-line"
                }`}
              >
                {/* 체크박스 (2026-12-21 사용자 결정): 동그라미. 안 고름 = 회색 선만, 고름 = 주색으로 채운 동그라미 + 흰 체크 */}
                <span
                  aria-hidden
                  className={`grid size-7 shrink-0 place-content-center rounded-full border-2 transition-colors ${
                    on ? "border-brand bg-brand" : "border-line bg-paper"
                  }`}
                >
                  {on && (
                    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                  )}
                </span>
                {/* 물건 그림 28px (2026-12-21, 시안 B-1) */}
                <ItemArt name={item.name} />
                {/* 2026-12-21 사용자 결정: 이름이 칸보다 길면 한 줄 말줄임(…). 예: 375px 폭에서 '쓰레기봉투'가 두 줄로 꺾였어요. 전체 이름은 title로 */}
                <span className="min-w-0 truncate" title={item.name}>{item.name}</span>
              </button>
              {on && <input type="hidden" name="item" value={item.id} />}
            </li>
          );
        })}
      </ul>

      {/* 목록에 없는 물건 안내 (2026-12-16): 직접 적기(S9)는 점검 뒤 장보기 목록에서 해요. */}
      {/* '자주 사는 물건 더하기·빼기' 링크는 2026-12-20 화면 위쪽(안내 문구 옆)으로 옮겼어요 (check/page.tsx). */}
      {/* 2026-12-22 사용자 요청: 다음 장보기 카드와 같은 모양 (.panel, 굵은 제목 → 작은 회색 아이콘 + 14px 한 줄).
          전(2026-12-21): 12px 모서리 칸 + 왼쪽 파란 연필 */}
      <div className="panel gap-1">
        <p className="font-bold">목록에 없는 물건이 있나요?</p>
        <p className="flex items-start gap-1.5 text-sm text-ink-2">
          <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" />
            <path d="M13.5 6.5l3 3" />
          </svg>
          점검을 마친 뒤 장보기 목록에서 직접 적어요.
        </p>
      </div>

      {state?.error && <p className="msg-error">{state.error}</p>}

      <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-paper-2 from-70% to-paper-2/0 px-5 pt-6 pb-4">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "저장하는 중…" : `점검 완료 (${picked.size}개 고름)`}
        </button>
      </div>
    </form>
  );
}
