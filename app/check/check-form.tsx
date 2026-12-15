"use client";
// S5. 훑기 화면: 누르면 고르고, 다시 누르면 풀어요. 처음엔 모두 선택 안 된 상태예요 (D10).
import { useActionState, useState } from "react";
import Link from "next/link";
import { completeCheck } from "./actions";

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
                className={`flex min-h-13 w-full items-center gap-2 rounded-xl border px-3.5 text-left font-medium transition-colors ${
                  on ? "border-ink bg-cyan text-ink" : "border-line bg-paper hover:bg-paper-2"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid size-5 shrink-0 place-content-center rounded-md border-2 ${
                    on ? "border-ink bg-ink" : "border-ink/40"
                  }`}
                >
                  {on && (
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="#02DDFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                  )}
                </span>
                <span className="min-w-0 break-words">{item.name}</span>
              </button>
              {on && <input type="hidden" name="item" value={item.id} />}
            </li>
          );
        })}
      </ul>

      {/* 목록에 없는 물건 안내 (2026-12-16): 직접 적기(S9)는 점검 뒤 장보기 목록에서 해요. */}
      <div className="flex flex-col items-start gap-1">
        <p className="text-[0.875rem] text-ink-3">
          목록에 없는 물건은 점검 뒤 장보기 목록에서 직접 적을 수 있어요.
        </p>
        {/* 자주 사는 물건으로 바로 가는 길 (2026-12-16). 점검에 나오는 물건을 고치고 싶은 순간이 여기예요. */}
        <Link
          href="/items"
          className="-my-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ink-2 underline underline-offset-4 transition-colors hover:text-ink"
        >
          자주 사는 물건 고치기
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </Link>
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
