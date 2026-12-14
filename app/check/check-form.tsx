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
    <form action={action} className="flex flex-col gap-3">
      <ul className="grid grid-cols-2 gap-2">
        {items.map((item) => {
          const on = picked.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(item.id)}
                className={`w-full rounded border px-3 py-3 text-left ${
                  on ? "border-black bg-black text-white" : "bg-white"
                }`}
              >
                {on ? "✓ " : ""}
                {item.name}
              </button>
              {on && <input type="hidden" name="item" value={item.id} />}
            </li>
          );
        })}
      </ul>

      {state?.error && <p className="text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="sticky bottom-4 rounded bg-black px-4 py-4 font-semibold text-white"
      >
        {pending ? "저장하는 중…" : `점검 완료 (${picked.size}개 고름)`}
      </button>
    </form>
  );
}
