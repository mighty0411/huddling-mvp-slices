"use client";
// S5. 훑기 화면: 누르면 고르고, 다시 누르면 풀어요. 처음엔 모두 선택 안 된 상태예요 (D10).
import { useActionState, useState } from "react";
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

      {state?.error && <p className="msg-error">{state.error}</p>}

      <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-paper from-70% to-paper/0 px-5 pt-6 pb-4">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "저장하는 중…" : `점검 완료 (${picked.size}개 고름)`}
        </button>
      </div>
    </form>
  );
}
