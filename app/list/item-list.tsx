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
      <p className="row-head">
        <span>
          {optimistic.filter((it) => it.checked).length} / {optimistic.length} 담음
        </span>
        <span>넣은 사람</span>
      </p>
      {failed && <p className="msg-error">저장하지 못했어요. 다시 눌러 주세요.</p>}
      <ol className="rows">
        {optimistic.map((item) => {
          const family = item.source === "family";
          // S9: 직접 적은 물건은 "직접"으로 보여 줘요.
          const label = family ? "가족" : item.source === "manual" ? "직접" : "나";
          return (
            <li key={item.id}>
              <label className="row cursor-pointer transition-colors hover:bg-paper-2">
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggle(item)}
                  className="check-box"
                />
                <span
                  className={`min-w-0 flex-1 break-words ${
                    item.checked ? "text-ink-3 line-through decoration-ink-3" : "font-medium"
                  }`}
                >
                  {item.name}
                </span>
                <span
                  className={`tag ${family ? "tag-family" : "tag-me"}`}
                >
                  {label}
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
