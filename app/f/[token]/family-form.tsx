"use client";
// S7. 가족 화면의 입력 칸 (D3: 추가만, 내가 방금 넣은 물건만 보여 줘요)
// "방금 넣은 물건"은 서버에서 다시 읽지 않고 이 화면이 기억만 해요.
import { useActionState, useState } from "react";
import ItemArt from "@/app/item-art";
import Toast from "@/app/toast";
import { addFamilyItem, type AddResult } from "./actions";

const MESSAGES: Record<Exclude<AddResult, "added">, string> = {
  invalid: "1~30자로 적어 주세요",
  full: "이번 장보기에는 더 넣을 수 없어요",
  closed: "이번 장보기는 끝났어요",
  missing: "링크를 다시 확인해 주세요",
  error: "넣지 못했어요. 다시 눌러 주세요.",
};

export default function FamilyForm({ token }: { token: string }) {
  const [name, setName] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  // 넣을 때마다 숫자를 올려서, 같은 "넣었어요"도 매번 새 토스트로 떠요 (2026-12-21)
  const [toast, setToast] = useState(0);

  const [result, action, pending] = useActionState<AddResult | null>(async () => {
    const clean = name.trim();
    if (clean.length < 1 || clean.length > 30) return "invalid";
    const r = await addFamilyItem(token, clean);
    if (r === "added") {
      setAdded((prev) => [...prev, clean]);
      setName("");
      setToast((n) => n + 1);
    }
    return r;
  }, null);

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col gap-3">
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="참기름"
          autoComplete="off"
          aria-label="물건 이름"
          maxLength={30}
          className="field"
        />
        <button
          type="submit"
          disabled={pending}
          className="btn-primary"
        >
          {pending ? "넣는 중…" : "더하기"}
        </button>
        {result && result !== "added" && <p className="msg-error">{MESSAGES[result]}</p>}
      </form>

      {added.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="row-head">
            <span>방금 넣은 물건</span>
            <span>{added.length}개</span>
          </p>
          {/* 2026-12-22 사용자 요청: 장보기 목록과 같은 모양 (물건 그림, 줄 사이 선 없음, 한 줄 56px). 흰 바탕이라 바깥 테두리만 남겨요 */}
          <ul data-testid="just-added" className="rows rows-plain border">
            {added.map((item, i) => (
              <li key={i} className="row py-3.5">
                <ItemArt name={item} />
                <span className="min-w-0 flex-1 font-medium break-words">{item}</span>
                <span className="tag tag-family">가족</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {/* 결과 알림은 아래 토스트로 (design.md 패턴 4, 2026-12-21: 전에는 초록 글자). 오류는 칸 아래 빨간 글자 그대로 */}
      {toast > 0 && <Toast key={toast} message="넣었어요" bottom="screen" />}
    </div>
  );
}

