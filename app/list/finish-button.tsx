"use client";
// S10. 목록 맨 아래 "장보기 완료" 버튼
// 2026-12-16 추가: 아직 안 담은 물건이 있으면 바로 끝내지 않고 한 번 물어봐요.
// (못 산 물건은 다음 장보기로 넘어가지 않아서, 잊지 않게요.)
import { useActionState, useState } from "react";
import { finishTrip, type FinishState } from "./finish-actions";

export default function FinishButton({
  tripId,
  uncheckedCount,
}: {
  tripId: string;
  // 체크 안 한 물건 수. 체크할 때마다 화면이 새로 읽어 와서 맞춰져요.
  uncheckedCount: number;
}) {
  const [state, action, pending] = useActionState<FinishState>(
    () => finishTrip(tripId),
    null,
  );
  const [asking, setAsking] = useState(false);

  // 묻는 중인데 그 사이 다 담았으면, 묻지 않고 보통 버튼으로 돌아가요.
  if (asking && uncheckedCount > 0) {
    return (
      <form action={action} className="panel mt-2" aria-live="polite">
        <p className="font-semibold">
          아직 안 담은 물건이 {uncheckedCount}개 있어요. 그래도 끝낼까요?
        </p>
        <p className="text-[0.875rem] text-ink-3">끝내면 안 담은 물건은 다음 장보기로 넘어가지 않아요.</p>
        {state?.error && <p className="msg-error">{state.error}</p>}
        <button type="button" onClick={() => setAsking(false)} disabled={pending} className="btn-primary">
          계속 장보기
        </button>
        <button type="submit" disabled={pending} className="btn-secondary">
          {pending ? "끝내는 중…" : "그래도 끝내기"}
        </button>
      </form>
    );
  }

  return (
    <form action={action} className="mt-2 flex flex-col gap-2">
      {state?.error && <p className="msg-error">{state.error}</p>}
      <button
        type={uncheckedCount > 0 ? "button" : "submit"}
        onClick={uncheckedCount > 0 ? () => setAsking(true) : undefined}
        disabled={pending}
        className="btn-secondary"
      >
        {pending ? "끝내는 중…" : "장보기 완료"}
      </button>
    </form>
  );
}
