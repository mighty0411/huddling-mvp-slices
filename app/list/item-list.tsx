"use client";
// S8. 합쳐진 장보기 목록: 물건마다 "나" / "가족" 표시 + 체크 칸 (D12)
// S11 (2026-12-20). 물건마다 빼기(원 안 −). 뺀 뒤 3초 동안 아래 안내의 '취소'로 살려요.
// 누르자마자 화면을 바꾸고, 저장에 실패하면 원래대로 되돌려요.
import { useEffect, useOptimistic, useTransition, useState } from "react";
import { setChecked } from "./check-actions";
import { setRemoved } from "./remove-actions";
import FinishButton from "./finish-button";
import ItemArt from "../item-art";
import SceneArt from "./scene-art";

export type ListItem = {
  id: string;
  name: string;
  source: "scan" | "family" | "manual";
  checked: boolean;
};

type Change = { type: "check"; id: string; checked: boolean } | { type: "remove"; id: string };

export default function ItemList({ tripId, items, note = null }: { tripId: string; items: ListItem[]; note?: string | null }) {
  const [optimistic, apply] = useOptimistic(items, (state, change: Change) =>
    change.type === "check"
      ? state.map((it) => (it.id === change.id ? { ...it, checked: change.checked } : it))
      : state.filter((it) => it.id !== change.id),
  );
  const [, startTransition] = useTransition();
  const [failed, setFailed] = useState<string | null>(null);
  // 방금 뺀 물건 (되돌리기 안내에 보여 줘요)
  const [removed, setRemovedItem] = useState<ListItem | null>(null);

  // 자주 사는 물건에서 더하고 돌아왔을 때 토스트 (2026-12-21: '물건 +N' 글자 대신).
  // 2.5초 뒤 사라지고, 새로고침해도 다시 뜨지 않게 주소의 ?added=… 를 지워요.
  const [toast, setToast] = useState<string | null>(note);
  useEffect(() => {
    if (!note) return;
    window.history.replaceState(null, "", window.location.pathname);
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [note]);

  // 취소 안내는 3초 뒤 사라져요 (2026-12-20: 5초 → 3초. **가정**: 3초면 누를 수 있어요).
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemovedItem(null), 3000);
    return () => clearTimeout(t);
  }, [removed]);

  function toggle(item: ListItem) {
    const next = !item.checked;
    setFailed(null);
    startTransition(async () => {
      apply({ type: "check", id: item.id, checked: next });
      const { ok } = await setChecked(item.id, next);
      if (!ok) setFailed("저장하지 못했어요. 다시 눌러 주세요.");
    });
  }

  function remove(item: ListItem) {
    setFailed(null);
    setRemovedItem(item);
    startTransition(async () => {
      apply({ type: "remove", id: item.id });
      const { ok } = await setRemoved(item.id, true);
      if (!ok) {
        setRemovedItem(null);
        setFailed("빼지 못했어요. 다시 눌러 주세요.");
      }
    });
  }

  function undo() {
    if (!removed) return;
    const item = removed;
    setRemovedItem(null);
    startTransition(async () => {
      const { ok } = await setRemoved(item.id, false);
      if (!ok) setFailed("되돌리지 못했어요. 다시 눌러 주세요.");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {optimistic.length > 0 && (
        // 담은 개수는 아래 고정 줄로 옮겼어요 (2026-12-20)
        <p className="row-head">
          <span>물건</span>
          <span>넣은 사람</span>
        </p>
      )}
      {failed && <p className="msg-error">{failed}</p>}
      {optimistic.length === 0 ? (
        // 2026-12-21: 다른 그림 카드와 같은 구성 (3D 그림 → 20px 제목 → 16px 설명). 버튼은 바로 아래 더하기 칸이 대신해요.
        <div className="panel flex flex-col items-center gap-3 pt-10 pb-10 text-center">
          <div className="mb-2">
            <SceneArt kind="empty" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-xl font-bold">아직 물건이 없어요</p>
            <p className="text-base text-ink-2">아래에서 직접 적거나 자주 사는 물건에서 고르세요.</p>
          </div>
        </div>
      ) : (
        <ol className="rows rows-plain">
          {optimistic.map((item) => {
            const family = item.source === "family";
            // S9: 직접 적은 물건은 "직접"으로 보여 줘요.
            const label = family ? "가족" : item.source === "manual" ? "직접" : "나";
            return (
              <li key={item.id}>
                <div className="row py-1.5 pr-1.5">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggle(item)}
                      className="check-box"
                    />
                    <ItemArt name={item.name} />
                    <span
                      className={`min-w-0 flex-1 break-words ${
                        item.checked ? "text-ink-3 line-through decoration-ink-3" : "font-medium"
                      }`}
                    >
                      {item.name}
                    </span>
                    <span className={`tag ${family ? "tag-family" : "tag-me"}`}>{label}</span>
                  </label>
                  <button
                    type="button"
                    aria-label={`${item.name} 빼기`}
                    title="빼기"
                    onClick={() => remove(item)}
                    className="grid size-11 shrink-0 place-content-center rounded-full text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
                  >
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      <circle cx="12" cy="12" r="9" />
                      <path d="M8 12h8" />
                    </svg>
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {toast && !removed && (
        // 물건을 뺄 때 토스트와 같은 자리·모양 (취소 버튼만 없어요)
        <p
          role="status"
          className="fixed inset-x-4 bottom-[calc(8.75rem+max(0.5rem,env(safe-area-inset-bottom)))] z-20 mx-auto max-w-md rounded-xl bg-ink/90 px-4 py-3 text-[0.9375rem] text-paper"
        >
          {toast}
        </p>
      )}
      {removed && (
        // 하단 탭(63px + 아래 여백)과 장보기 완료 줄(65px) 위에 떠요. 화면 양옆 간격은 16px (2026-12-20)
        <div
          role="status"
          className="fixed inset-x-4 bottom-[calc(8.75rem+max(0.5rem,env(safe-area-inset-bottom)))] z-20 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-ink/90 py-2 pr-2 pl-4 text-[0.9375rem] text-white"
        >
          <span className="min-w-0 break-words">{removed.name} 뺐어요</span>
          <button
            type="button"
            onClick={undo}
            className="min-h-11 shrink-0 rounded-lg px-3 font-semibold text-white underline underline-offset-4"
          >
            {/* 2026-12-20: '되돌리기' → '취소' (더 짧고 익숙한 말) */}
            취소
          </button>
        </div>
      )}
      <FinishButton
        tripId={tripId}
        checkedCount={optimistic.filter((it) => it.checked).length}
        total={optimistic.length}
      />
    </div>
  );
}
