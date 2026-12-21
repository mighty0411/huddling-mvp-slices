"use client";
// S3. 자주 사는 물건 목록 맨 위 입력 칸 + "더하기" 버튼
// 더한 뒤 "OO을 더했어요" 안내를 보여 줘요 (2026-12-16). 2026-12-20부터 새 물건은 목록 맨 위에 보여요 (최신순).
import { useActionState, useState } from "react";
import { addFrequentItem, type AddResult } from "./actions";
import Toast from "@/app/toast";

const MESSAGES: Record<Exclude<AddResult, "added" | "duplicate">, string> = {
  invalid: "1~30자로 적어 주세요",
  error: "더하지 못했어요. 다시 눌러 주세요.",
};

// 마지막 글자에 받침이 있으면 앞의 것, 없으면 뒤의 것 (고등어를 / 김을, 고등어는 / 김은). 한글이 아니면 둘 다 적어요.
export function particle(word: string, withFinal: string, withoutFinal: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return `${withFinal}(${withoutFinal})`;
  return code % 28 === 0 ? withoutFinal : withFinal;
}
const objectParticle = (word: string) => particle(word, "을", "를");
const topicParticle = (word: string) => particle(word, "은", "는");

export default function AddForm() {
  const [name, setName] = useState("");
  const [addedName, setAddedName] = useState<string | null>(null);
  const [duplicateName, setDuplicateName] = useState<string | null>(null);
  // 더할 때마다 숫자를 올려서 매번 새 토스트로 떠요 (2026-12-21)
  const [toast, setToast] = useState(0);

  const [result, action, pending] = useActionState<AddResult | null>(async () => {
    const clean = name.trim();
    setAddedName(null);
    setDuplicateName(null);
    if (clean.length < 1 || clean.length > 30) return "invalid";
    const r = await addFrequentItem(clean);
    if (r === "duplicate") setDuplicateName(clean);
    if (r === "added") {
      setName("");
      setAddedName(clean);
      setToast((n) => n + 1);
    }
    return r;
  }, null);

  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="frequent-name" className="row-head text-sm text-ink-2">
        자주 사는 물건 더하기
      </label>
      <div className="flex gap-2">
        <input
          id="frequent-name"
          name="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
          }}
          placeholder="고등어"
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
      {/* 결과 알림은 하단 탭 위 토스트로 (2026-12-21, 전: 초록 글자). 오류는 칸 아래 빨간 글자 그대로 */}
      {toast > 0 && addedName && (
        <Toast key={toast} message={`${addedName}${objectParticle(addedName)} 더했어요. 목록 맨 위에 있어요.`} bottom="tabs" />
      )}
      {result === "duplicate" && duplicateName && (
        <p role="alert" className="msg-error">
          {duplicateName}{topicParticle(duplicateName)} 이미 목록에 있어요.
        </p>
      )}
      {result && result !== "added" && result !== "duplicate" && (
        <p role="alert" className="msg-error">
          {MESSAGES[result]}
        </p>
      )}
    </form>
  );
}
