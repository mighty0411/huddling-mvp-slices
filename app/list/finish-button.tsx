"use client";
// S10. "장보기 완료"
// 2026-12-20: 목록 맨 아래 버튼 → 하단 탭 바로 위에 붙은 줄 "N / M 담음 + 진행 막대 + 장보기 완료".
//   목록만 스크롤되고 이 줄은 늘 보여요. 버튼은 늘 시안, 다 담으면 왼쪽 글이 '다 담았어요'로 바뀌어요.
//   체크할 때마다 바로 맞춰지도록 ItemList가 이 줄을 그려요 (누르자마자 바뀌는 숫자와 같아요).
// 2026-12-16 추가: 아직 안 담은 물건이 있으면 바로 끝내지 않고 바텀시트로 한 번 물어봐요.
// (못 산 물건은 다음 장보기로 넘어가지 않아서, 잊지 않게요.)
// 바텀시트는 브라우저 기본 <dialog>를 써요: 뒤를 어둡게 하고, 뒤 화면을 못 누르게 하고, Esc로 닫혀요.
// design.md '담백한': 올라오는 움직임 없이 바로 보여요.
import { useActionState, useEffect, useRef, useState } from "react";
import { finishTrip, type FinishState } from "./finish-actions";
import SceneArt from "./scene-art";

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
      {/* 하단 탭 바로 위에 붙어요. 탭 높이 = 63px + 아래 여백 max(8px, 홈 막대 자리)
          2026-12-21: 탭 위 모서리가 둥글어져서, 이 줄을 16px 더 아래(탭 뒤)까지 늘려 모서리 틈에 회색 바탕이 보이지 않게 해요.
          늘린 만큼 아래 안쪽 여백(pb-4)을 줘서 내용 자리는 그대로예요. */}
      <form
        action={action}
        className="fixed inset-x-0 bottom-[calc(2.9375rem+max(0.5rem,env(safe-area-inset-bottom)))] z-10 bg-paper pb-4"
      >
        <div className="mx-auto flex max-w-md flex-col gap-1.5 px-5 py-2.5">
          {state?.error && !open && <p className="msg-error">{state.error}</p>}
          <div className="flex items-center gap-4">
            {/* 긴 막대 (2026-12-22 사용자 결정: 도넛은 점검 화면 카드에만) */}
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
              // 2026-12-20: 늘 시안 (사용자 결정). 다 담았는지는 왼쪽 '다 담았어요'로 알려 줘요.
              className="min-h-12 shrink-0 rounded-xl bg-brand px-5 text-[0.9375rem] font-semibold text-paper transition-colors hover:bg-brand-hover disabled:opacity-50"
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
          className="flex flex-col gap-3 px-5 pt-3 pb-[max(2.5rem,env(safe-area-inset-bottom))]"
        >
          {/* 2026-12-21 사용자 요청: 그림 카드와 같은 간격. 위 40px(손잡이 12 + 4 + 12 + 12), 설명→버튼 24px, 아래 40px */}
          <span aria-hidden className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
          {/* 2026-12-21 무드보드: 배치는 그대로, 내용만 '그림 → 굵은 제목 → 회색 설명' 가운데 정렬 (목록 없을 때 카드와 같은 구성) */}
          <div className="flex flex-col items-center gap-5 text-center">
            <SceneArt kind="basket" />
            <div className="flex flex-col gap-2">
              <p id="finish-sheet-title" className="text-xl font-bold">
                아직 안 담은 물건이 {uncheckedCount}개 있어요.
                <br />
                그래도 끝낼까요?
              </p>
              <p className="text-base text-ink-2 text-balance">끝내면 안 담은 물건은 다음 장보기로 넘어가지 않아요.</p>
            </div>
          </div>
          {state?.error && <p className="msg-error">{state.error}</p>}
          {/* 두 버튼을 한 줄에 나란히. 주 버튼(계속 장보기)은 오른쪽 */}
          <div className="mt-3 grid grid-cols-2 gap-3">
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
