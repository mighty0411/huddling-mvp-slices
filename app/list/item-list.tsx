"use client";
// S8. 합쳐진 장보기 목록: 물건마다 "나" / "가족" 표시 + 체크 칸 (D12)
// 누르자마자 화면을 바꾸고, 저장에 실패하면 원래대로 되돌려요.
import { useOptimistic, useTransition, useState } from "react";
import { setChecked } from "./check-actions";

export type ListItem = {
  id: string;
  name: string;
  source: "scan" | "family" | "manual";
  checked: boolean;
};

export default function ItemList({ items }: { items: ListItem[] }) {
  const [optimistic, setOptimistic] = useOptimistic(
    items,
    (state, change: { id: string; checked: boolean }) =>
      state.map((it) => (it.id === change.id ? { ...it, checked: change.checked } : it)),
  );
  const [, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function toggle(item: ListItem) {
    const next = !item.checked;
    setFailed(false);
    startTransition(async () => {
      setOptimistic({ id: item.id, checked: next });
      const { ok } = await setChecked(item.id, next);
      if (!ok) setFailed(true);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {failed && <p className="text-red-600">저장하지 못했어요. 다시 눌러 주세요.</p>}
      <ol className="flex flex-col divide-y rounded border">
        {optimistic.map((item) => {
          const family = item.source === "family";
          return (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggle(item)}
                  className="h-5 w-5 shrink-0"
                />
                <span
                  className={`min-w-0 flex-1 break-words ${
                    item.checked ? "text-gray-400 line-through" : ""
                  }`}
                >
                  {item.name}
                </span>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-xs ${
                    family ? "bg-amber-100 text-amber-900" : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {family ? "가족" : "나"}
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
