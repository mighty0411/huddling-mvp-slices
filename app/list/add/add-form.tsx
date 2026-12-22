"use client";

import ItemArt from "../../item-art";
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
                // 2026-12-21: 점검 칸과 같은 모양 (흰 카드, 고르면 주색 테두리, 동그라미 체크, 물건 그림)
                className={`flex min-h-14 w-full items-center gap-2 rounded-xl border px-3 text-left font-medium transition-colors ${
                  have
                    ? "cursor-not-allowed border-transparent bg-disabled-bg text-ink-3"
                    : on
                      ? "border-brand bg-paper text-ink ring-1 ring-brand"
                      : "border-transparent bg-paper hover:border-line"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid size-7 shrink-0 place-content-center rounded-full border-2 transition-colors ${
                    have ? "border-transparent bg-line" : on ? "border-brand bg-brand" : "border-line bg-paper"
                  }`}
                >
                  {(on || have) && (
                    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                  )}
                </span>
                <ItemArt name={item.name} />
                {/* 칸이 좁아서 '목록에 있음'은 이름 아래 줄에 둬요 (이름이 중간에 끊기지 않게) */}
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  {/* 2026-12-21: 점검 칸과 같이 긴 이름은 한 줄 말줄임(…) */}
                  <span className="truncate" title={item.name}>{item.name}</span>
                  {have && <span className="text-xs font-normal">목록에 있음</span>}
                </span>
              </button>
              {on && <input type="hidden" name="item" value={item.id} />}
            </li>
          );
        })}
      </ul>

      {state?.error && <p className="msg-error">{state.error}</p>}

      <div className="sticky bottom-0 -mx-5 flex flex-col gap-1 bg-gradient-to-t from-paper-2 from-70% to-paper-2/0 px-5 pt-6 pb-4">
        <button type="submit" disabled={pending || picked.size === 0} className="btn-primary disabled:bg-line disabled:text-ink-3">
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
