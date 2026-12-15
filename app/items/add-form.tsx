"use client";
// S3. 자주 사는 물건 목록 맨 아래 입력 칸 + "더하기" 버튼
import { useActionState, useState } from "react";
import { addFrequentItem, type AddResult } from "./actions";

const MESSAGES: Record<Exclude<AddResult, "added">, string> = {
  invalid: "1~30자로 적어 주세요",
  error: "더하지 못했어요. 다시 눌러 주세요.",
};

export default function AddForm() {
  const [name, setName] = useState("");

  const [result, action, pending] = useActionState<AddResult | null>(async () => {
    const clean = name.trim();
    if (clean.length < 1 || clean.length > 30) return "invalid";
    const r = await addFrequentItem(clean);
    if (r === "added") setName("");
    return r;
  }, null);

  return (
    <form action={action} className="flex flex-col gap-2">
      <label htmlFor="frequent-name" className="row-head">
        자주 사는 물건 더하기
      </label>
      <div className="flex gap-2">
        <input
          id="frequent-name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="고등어"
          autoComplete="off"
          className="field min-w-0 flex-1"
        />
        <button type="submit" disabled={pending} className="btn-secondary w-auto shrink-0 px-5">
          {pending ? "더하는 중…" : "더하기"}
        </button>
      </div>
      {result && result !== "added" && (
        <p role="alert" className="msg-error">
          {MESSAGES[result]}
        </p>
      )}
    </form>
  );
}
