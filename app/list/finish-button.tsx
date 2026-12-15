"use client";
// S10. 목록 맨 아래 "장보기 완료" 버튼
import { useActionState } from "react";
import { finishTrip, type FinishState } from "./finish-actions";

export default function FinishButton({ tripId }: { tripId: string }) {
  const [state, action, pending] = useActionState<FinishState>(
    () => finishTrip(tripId),
    null,
  );

  return (
    <form action={action} className="mt-2 flex flex-col gap-2">
      {state?.error && <p className="msg-error">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="btn-secondary"
      >
        {pending ? "끝내는 중…" : "장보기 완료"}
      </button>
    </form>
  );
}
