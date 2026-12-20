"use client";
// S10. "장보기 완료"
// 2026-12-20: 목록 맨 아래 버튼 → 하단 탭 바로 위에 붙은 줄 "N / M 담음 + 진행 막대 + 장보기 완료".
//   목록만 스크롤되고 이 줄은 늘 보여요. 다 담으면 버튼이 시안색으로 바뀌어요 (이제 끝내면 된다는 신호).
//   체크할 때마다 바로 맞춰지도록 ItemList가 이 줄을 그려요 (누르자마자 바뀌는 숫자와 같아요).
// 2026-12-16 추가: 아직 안 담은 물건이 있으면 바로 끝내지 않고 바텀시트로 한 번 물어봐요.
// (못 산 물건은 다음 장보기로 넘어가지 않아서, 잊지 않게요.)
// 바텀시트는 브라우저 기본 <dialog>를 써요: 뒤를 어둡게 하고, 뒤 화면을 못 누르게 하고, Esc로 닫혀요.
// design.md '담백한': 올라오는 움직임 없이 바로 보여요.
import { useActionState, useEffect, useRef, useState } from "react";
import { finishTrip, type FinishState } from "./finish-actions";

export default function FinishButton({
  tripId,
  checkedCount,
  total,
}: {
  tripId: string;
  // 담은(체크한) 물건 수와 전체 물건 수. 체크하자마자 바뀌어요.
  checkedCount: number;
  total: number;
}) {
  const uncheckedCount = total - checkedCount;
  const allDone = total > 0 && uncheckedCount === 0;
  const [state, action, pending] = useActionState<FinishState>(
    () => finishTrip(tripId),
    null,
  );
  const [asking, setAsking] = useState(false);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const stayRef = useRef<HTMLButtonElement>(null);
  const open = asking && uncheckedCount > 0;

  // asking 상태에 맞춰 바텀시트를 열고 닫아요.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (open && !sheet.open) {
      sheet.showModal();
      // 실수로 끝내지 않게, 처음 초점은 '계속 장보기'에 둬요.
      stayRef.current?.focus();
    }
    if (!open && sheet.open) sheet.close();
  }, [open]);

  return (
    <>
      {/* 하단 탭 바로 위에 붙어요. 탭 높이 = 63px + 아래 여백 max(8px, 홈 막대 자리) */}
      <form
        action={action}
        className="fixed inset-x-0 bottom-[calc(3.9375rem+max(0.5rem,env(safe-area-inset-bottom)))] z-10 border-t border-line bg-paper/95 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-md flex-col gap-1.5 px-5 py-2.5">
          {state?.error && !open && <p className="msg-error">{state.error}</p>}
          <div className="flex items-center gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <p className="text-sm font-semibold" aria-live="polite">
                {allDone ? "다 담았어요" : `${checkedCount} / ${total} 담음`}
              </p>
              <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-paper-2">
                <div
                  className="h-full rounded-full bg-ink transition-[width] duration-200"
                  style={{ width: `${total ? (checkedCount / total) * 100 : 0}%` }}
                />
              </div>
            </div>
            <button
              type={uncheckedCount > 0 ? "button" : "submit"}
              onClick={uncheckedCount > 0 ? () => setAsking(true) : undefined}
              disabled={pending}
              className={`min-h-11 shrink-0 rounded-xl px-5 text-[0.9375rem] font-semibold text-ink transition-colors disabled:opacity-50 ${
                allDone ? "bg-cyan hover:brightness-95" : "border border-ink bg-paper hover:bg-paper-2"
              }`}
            >
              {pending ? "끝내는 중…" : "장보기 완료"}
            </button>
          </div>
        </div>
      </form>

      <dialog
        ref={sheetRef}
        aria-labelledby="finish-sheet-title"
        // Esc나 뒤로 가기로 닫혀도 상태를 맞춰요.
        onClose={() => setAsking(false)}
        // 어두운 바깥(시트 밖)을 누르면 닫혀요.
        onClick={(e) => {
          if (e.target === e.currentTarget && !pending) setAsking(false);
        }}
        className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto w-full max-w-md rounded-t-2xl bg-paper p-0 text-ink backdrop:bg-ink/40"
      >
        <form
          action={action}
          className="flex flex-col gap-3 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          <span aria-hidden className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" />
          <p id="finish-sheet-title" className="text-lg font-bold">
            아직 안 담은 물건이 {uncheckedCount}개 있어요. 그래도 끝낼까요?
          </p>
          <p className="text-[0.9375rem] text-ink-3">
            끝내면 안 담은 물건은 다음 장보기로 넘어가지 않아요.
          </p>
          {state?.error && <p className="msg-error">{state.error}</p>}
          {/* 두 버튼을 한 줄에 나란히. 주 버튼(계속 장보기)은 오른쪽 */}
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button type="submit" disabled={pending} className="btn-secondary">
              {pending ? "끝내는 중…" : "그래도 끝내기"}
            </button>
            <button
              ref={stayRef}
              type="button"
              onClick={() => setAsking(false)}
              disabled={pending}
              className="btn-primary"
            >
              계속 장보기
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
