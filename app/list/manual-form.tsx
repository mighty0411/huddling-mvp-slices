"use client";
// S9. 장보기 목록 아래쪽 입력 칸 1개 + "더하기" 버튼 (D11). 물건 넣는 버튼은 모두 "+ 더하기" (docs/design.md 화면 패턴 10)
import { useActionState, useState, type ReactNode } from "react";
import { addManualItem, type ManualResult } from "./manual-actions";

const MESSAGES: Record<Exclude<ManualResult, "added">, string> = {
  invalid: "1~30자로 적어 주세요",
  error: "적지 못했어요. 다시 눌러 주세요.",
};

// aside: 입력 칸 아래 오른쪽에 둘 것 (장보기 목록에서는 '자주 사는 물건에서 고르기' 링크, 2026-12-20)
export default function ManualForm({ tripId, aside }: { tripId: string; aside?: ReactNode }) {
  const [name, setName] = useState("");

  const [result, action, pending] = useActionState<ManualResult | null>(async () => {
    const clean = name.trim();
    if (clean.length < 1 || clean.length > 30) return "invalid";
    const r = await addManualItem(tripId, clean);
    if (r === "added") setName("");
    return r;
  }, null);

  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="manual-name" className="row-head text-sm text-ink-2">
        빠진 물건 더하기
      </label>
      <div className="flex gap-2">
        <input
          id="manual-name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="생일초"
          autoComplete="off"
          className="field min-w-0 flex-1"
        />
        <button type="submit" disabled={pending} className="btn-secondary w-auto shrink-0 px-5">
          {pending ? (
            "더하는 중…"
          ) : (
            <>
              <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <path d="M12 5v14M5 12h14" />
              </svg>
              더하기
            </>
          )}
        </button>
      </div>
      {result && result !== "added" && (
        <p role="alert" className="msg-error">
          {MESSAGES[result]}
        </p>
      )}
      {/* 2026-12-21: 제목 줄 오른쪽 → 입력 칸 아래 오른쪽으로 내렸어요 (빈 목록 안내 '아래에서 직접 적거나 자주 사는 물건에서 고르세요' 순서와 같게) */}
      {aside && <div className="flex justify-end">{aside}</div>}
    </form>
  );
}
