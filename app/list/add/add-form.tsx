"use client";
// 자주 사는 물건 고르기 칸 (점검 화면 check-form.tsx와 같은 모양)
// 이미 목록에 있는 물건은 누를 수 없고 '목록에 있음'으로 보여요.
import { useActionState, useState } from "react";
import Link from "next/link";
import { addFromFrequent } from "./actions";

type Item = { id: string; name: string };

export default function AddForm({ items, inList }: { items: Item[]; inList: string[] }) {
  const already = new Set(inList);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [state, action, pending] = useActionState(addFromFrequent, null);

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
          const have = already.has(item.name);
          const on = !have && picked.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                disabled={have}
                aria-pressed={on}
                onClick={() => toggle(item.id)}
                className={`flex min-h-13 w-full items-center gap-2 rounded-xl border px-3.5 text-left font-medium transition-colors ${
                  have
                    ? "cursor-not-allowed border-line bg-paper-2 text-ink-3"
                    : on
                      ? "border-ink bg-cyan text-ink"
                      : "border-line bg-paper hover:bg-paper-2"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid size-5 shrink-0 place-content-center rounded-md border-2 ${
                    have ? "border-ink/20 bg-ink/20" : on ? "border-ink bg-ink" : "border-ink/40"
                  }`}
                >
                  {(on || have) && (
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke={have ? "#FFFFFF" : "#02DDFF"} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                  )}
                </span>
                {/* 칸이 좁아서 '목록에 있음'은 이름 아래 줄에 둬요 (이름이 중간에 끊기지 않게) */}
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  <span className="break-words">{item.name}</span>
                  {have && <span className="text-xs font-normal">목록에 있음</span>}
                </span>
              </button>
              {on && <input type="hidden" name="item" value={item.id} />}
            </li>
          );
        })}
      </ul>

      {state?.error && <p className="msg-error">{state.error}</p>}

      <div className="sticky bottom-0 -mx-5 flex flex-col gap-1 bg-gradient-to-t from-paper from-70% to-paper/0 px-5 pt-6 pb-4">
        <button type="submit" disabled={pending || picked.size === 0} className="btn-primary disabled:opacity-40">
          {pending ? "더하는 중…" : `목록에 더하기 (${picked.size}개)`}
        </button>
        <Link
          href="/list"
          className="inline-flex min-h-11 items-center justify-center text-sm font-semibold text-ink-2 underline underline-offset-4"
        >
          그냥 돌아가기
        </Link>
      </div>
    </form>
  );
}
