"use client";
// S6. "가족에게 묻기" 버튼 (D13)
// - 휴대폰: 공유하기 창을 열어요 (여기서 카카오톡 고르기)
// - 컴퓨터나 공유하기 창이 없는 기기: 링크 글자 + "링크 복사"
// - 2026-12-20: 장보기 목록(variant "card")에서는 목록과 섞이지 않게 회색 카드 하나로 묶어요.
//   보내기 전: 제목 + 설명 한 줄 + 큰 버튼 / 보낸 뒤: "가족에게 물어봤어요" + 작은 '가족에게 묻기' 한 줄
import { useState } from "react";
import { markShared } from "./actions";

const MESSAGE = "이번에 장 보러 가요. 뭐 사 올까요? 👉";

export default function ShareButton({
  tripId,
  shareToken,
  variant = "primary",
  shared = false,
  cardButton = "primary",
}: {
  tripId: string;
  shareToken: string;
  // 이미 링크를 보냈는지 (shopping_trips.shared_at). 보냈으면 작은 '가족에게 묻기'로 보여요.
  shared?: boolean;
  // 점검 화면에서는 '장보기 목록 보기'가 주 버튼이라 테두리 버튼으로 써요.
  // 장보기 목록은 "card": 회색 카드 안에 묶어서 목록과 나눠 보여요.
  variant?: "primary" | "secondary" | "card";
  // 카드 안 '가족에게 묻기' 버튼 모양. 점검 요약은 '장보기 목록 보기'가 시안이라 테두리 버튼으로 써요 (2026-12-20).
  cardButton?: "primary" | "secondary";
}) {
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  function onAsk() {
    const url = `${window.location.origin}/f/${shareToken}`;
    const text = `${MESSAGE} ${url}`;

    // 버튼을 누른 것 = 링크를 보낸 것 (D17). 기다리지 않고 바로 공유하기 창을 열어요.
    void markShared(tripId);

    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (isPhone && typeof navigator.share === "function") {
      navigator.share({ text }).catch((err: unknown) => {
        // 사용자가 그냥 닫은 경우(AbortError)는 그대로 두고, 다른 문제면 링크 복사를 보여 줘요.
        if (!(err instanceof DOMException && err.name === "AbortError")) setLink(url);
      });
      return;
    }
    setLink(url);
  }

  async function onCopy() {
    if (!link) return;
    const text = `${MESSAGE} ${link}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      // 브라우저가 새 복사 방식을 막으면, 예전 방식으로 한 번 더 시도해요.
      setCopied(copyOldWay(text) ? "ok" : "fail");
    }
  }

  // 링크 글자 + 복사 (컴퓨터, 또는 공유하기 창이 없는 기기)
  const linkBox = link && (
    <div className={`flex flex-col gap-3 rounded-xl p-4 ${variant === "card" ? "bg-paper" : "bg-paper-2"}`}>
      <p data-testid="share-link" className="break-all text-sm text-ink-2 select-all">
        {link}
      </p>
      <button type="button" onClick={onCopy} className="btn-secondary">
        링크 복사
      </button>
      {copied === "ok" && <p className="msg-success">복사했어요</p>}
      {copied === "fail" && (
        <p className="msg-error">복사하지 못했어요. 위 링크를 길게 눌러 복사해 주세요.</p>
      )}
    </div>
  );

  if (variant === "card") {
    return (
      <section aria-label="가족에게 묻기" className="flex flex-col gap-3 rounded-xl bg-paper-2 p-4">
        {shared ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold">가족에게 물어봤어요</p>
              <p className="text-sm text-ink-2">가족이 적으면 &lsquo;가족&rsquo;으로 보여요.</p>
            </div>
            <button
              type="button"
              onClick={onAsk}
              className="min-h-11 shrink-0 rounded-xl border border-ink bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:bg-paper-2"
            >
              가족에게 묻기
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold">가족에게 물어보기</p>
              <p className="text-sm text-ink-2">링크를 보내면 가족이 필요한 걸 직접 적어요.</p>
            </div>
            <button
              type="button"
              onClick={onAsk}
              className={cardButton === "primary" ? "btn-primary" : "btn-secondary"}
            >
              가족에게 묻기
            </button>
          </>
        )}
        {linkBox}
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onAsk}
        className={variant === "primary" ? "btn-primary" : "btn-secondary"}
      >
        가족에게 묻기
      </button>
      {linkBox}
    </div>
  );
}

function copyOldWay(text: string): boolean {
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.position = "absolute";
  box.style.left = "-9999px";
  document.body.appendChild(box);
  box.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(box);
  return ok;
}
