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
                className={`flex min-h-13 w-full items-center gap-2 rounded-xl border px-3 text-left font-medium transition-colors ${
                  on ? "border-brand bg-paper text-ink ring-1 ring-brand" : "border-line bg-paper hover:bg-paper-2"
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
                <span className="min-w-0 break-words">{item.name}</span>
              </button>
              {on && <input type="hidden" name="item" value={item.id} />}
            </li>
          );
        })}
      </ul>

      {/* 목록에 없는 물건 안내 (2026-12-16): 직접 적기(S9)는 점검 뒤 장보기 목록에서 해요. */}
      {/* '자주 사는 물건 수정' 링크는 2026-12-20 화면 위쪽(안내 문구 옆)으로 옮겼어요 (check/page.tsx). */}
      <div className="flex flex-col items-start gap-1">
        <p className="text-[0.875rem] text-ink-3">
          목록에 없는 물건은 점검 뒤 장보기 목록에서 직접 적을 수 있어요.
        </p>
      </div>

      {state?.error && <p className="msg-error">{state.error}</p>}

      <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-paper from-70% to-paper/0 px-5 pt-6 pb-4">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "저장하는 중…" : `점검 완료 (${picked.size}개 고름)`}
        </button>
      </div>
    </form>
  );
}
