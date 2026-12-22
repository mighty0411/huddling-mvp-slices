"use client";
// S3. 자주 사는 물건 목록 (2026-12-20: 최신순 + 빼기 '취소')
// - 새로 더한 물건이 맨 위에 보여요. 번호는 두지 않아요 (순위처럼 보여서).
// - 빼기(원 안 −)를 누르면 바로 사라지고, 하단 탭 위에 "OO 뺐어요 · 취소"가 3초 떠요.
//   장보기 목록(app/list/item-list.tsx)과 같은 모양·같은 동작이에요 (docs/design.md 화면 패턴 12).
// - 취소는 지운 물건을 같은 id·이름·만든 시각으로 다시 넣어서 원래 자리로 돌아와요.
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { removeFrequentItem, restoreFrequentItem, type RemovedItem } from "./actions";
import { particle } from "./add-form";
import ItemArt from "../item-art";
import EmptyCard from "../list/empty-card";

export type FrequentItem = { id: string; name: string };

export default function ItemsList({ items }: { items: FrequentItem[] }) {
  const [optimistic, hide] = useOptimistic(items, (state, id: string) =>
    state.filter((it) => it.id !== id),
  );
  const [, startTransition] = useTransition();
  const [failed, setFailed] = useState<string | null>(null);
  // 방금 뺀 물건 (취소 안내에 보여 줘요)
  const [removed, setRemoved] = useState<RemovedItem | null>(null);

  // 취소 안내는 3초 뒤 사라져요 (장보기 목록과 같아요, 2026-12-20: 5초 → 3초).
  useEffect(() => {
    if (!removed) return;
    const t = setTimeout(() => setRemoved(null), 3000);
    return () => clearTimeout(t);
  }, [removed]);

  function remove(item: FrequentItem) {
    setFailed(null);
    setRemoved(null);
    startTransition(async () => {
      hide(item.id);
      const result = await removeFrequentItem(item.id);
      if (result.ok) setRemoved(result.item);
      else setFailed("빼지 못했어요. 다시 눌러 주세요.");
    });
  }

  function undo() {
    if (!removed) return;
    const item = removed;
    setRemoved(null);
    startTransition(async () => {
      const result = await restoreFrequentItem(item);
      if (result === "duplicate") setFailed(`${item.name}${particle(item.name, "은", "는")} 이미 목록에 있어요.`);
      else if (result === "error") setFailed("되살리지 못했어요. 위에서 다시 더해 주세요.");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="row-head">
        <span>이름 · 최근에 더한 순</span>
        <span>
          <span data-testid="item-count">{optimistic.length}</span>개
        </span>
      </p>
      {failed && <p className="msg-error">{failed}</p>}
      {optimistic.length === 0 ? (
        // 2026-12-21: 장보기 목록의 빈 카드와 같은 그림 카드. 더하기는 바로 위 입력 칸이 맡아서 버튼 없음
        <EmptyCard inCard art="empty" title="자주 사는 물건을 더해 주세요" desc="위 칸에 이름을 적으면 점검 때 훑어볼 수 있어요." />
      ) : (
        <ol className="rows rows-plain">
          {optimistic.map((item) => (
            <li key={item.id} className="row py-1.5">
              {/* 2026-12-21: 장보기 목록과 같은 모양 (물건 그림 + 선 없는 흰 카드) */}
              <ItemArt name={item.name} />
              <span className="min-w-0 flex-1 break-words font-medium">{item.name}</span>
              {/* 빼기: 원 안에 − 아이콘. 화면 읽기 프로그램에는 "우유 빼기"로 읽혀요. 누르는 자리는 44px. */}
              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`${item.name} 빼기`}
                title="빼기"
                className="-mr-2 grid size-11 shrink-0 place-content-center rounded-full text-ink-3 transition-colors hover:bg-paper-2 hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8 12h8" />
                </svg>
              </button>
            </li>
          ))}
        </ol>
      )}
      {removed && (
        // 하단 탭 위에 떠요. 화면 양옆 간격 16px (장보기 목록 안내와 같아요)
        <div
          role="status"
          className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-ink/90 py-2 pr-2 pl-4 text-[0.9375rem] text-white"
        >
          <span className="min-w-0 break-words">{removed.name} 뺐어요</span>
          <button
            type="button"
            onClick={undo}
            className="min-h-11 shrink-0 rounded-lg px-3 font-semibold text-white underline underline-offset-4"
          >
            취소
          </button>
        </div>
      )}
    </div>
  );
}
