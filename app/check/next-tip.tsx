"use client";

// 점검 후 화면 [장보기 목록 보기] 버튼 위 말풍선 "다음 할 일은 여기서 해요" (2026-12-21).
// 2026-12-21 사용자 요청: 오른쪽 X로 닫을 수 있어요. 한 번 닫으면 이 휴대폰 브라우저에서는 다시 안 나와요
// (처음 안내 카드와 같은 방식, DB 변경 없음).
import { useState, useSyncExternalStore } from "react";

const CLOSED_KEY = "next-tip-closed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function NextTip() {
  // 서버에서는 '닫았다'로 쳐서 그리지 않아요. 브라우저에서 안 닫았을 때만 나타나요.
  const closed = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(CLOSED_KEY) !== null,
    () => true,
  );
  const [dismissed, setDismissed] = useState(false);
  if (closed || dismissed) return null;

  return (
    <p className="relative flex items-center gap-1 rounded-lg bg-ink/90 py-2 pr-1 pl-3 text-[0.8125rem] font-semibold text-paper">
      다음 할 일은 여기서 해요
      {/* X: 바탕 없는 아이콘이라 버튼 높이 규칙(56/48) 밖. 누르는 자리는 목록 빼기 버튼과 같은 44px, 말풍선 높이는 그대로(-my) */}
      <button
        type="button"
        aria-label="말풍선 닫기"
        onClick={() => {
          localStorage.setItem(CLOSED_KEY, new Date().toISOString());
          setDismissed(true);
        }}
        className="-my-3 -mr-2 grid size-11 shrink-0 place-content-center rounded-full text-paper/80 transition-colors hover:text-paper"
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
      <span aria-hidden className="absolute top-full left-1/2 -ml-1.5 border-x-[6px] border-t-[6px] border-x-transparent border-t-ink/90" />
    </p>
  );
}
