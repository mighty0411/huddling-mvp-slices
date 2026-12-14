"use client";
// S6. "가족에게 묻기" 버튼 (D13)
// - 휴대폰: 공유하기 창을 열어요 (여기서 카카오톡 고르기)
// - 컴퓨터나 공유하기 창이 없는 기기: 링크 글자 + "링크 복사"
import { useState } from "react";
import { markShared } from "./actions";

const MESSAGE = "이번에 장 보러 가요. 뭐 사 올까요? 👉";

export default function ShareButton({
  tripId,
  shareToken,
}: {
  tripId: string;
  shareToken: string;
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

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onAsk}
        className="rounded bg-black px-4 py-3 font-semibold text-white"
      >
        가족에게 묻기
      </button>

      {link && (
        <div className="flex flex-col gap-2 rounded border p-3">
          <p data-testid="share-link" className="break-all text-sm select-all">
            {link}
          </p>
          <button type="button" onClick={onCopy} className="rounded border px-4 py-2">
            링크 복사
          </button>
          {copied === "ok" && <p className="text-sm text-green-700">복사했어요</p>}
          {copied === "fail" && (
            <p className="text-sm text-red-600">복사하지 못했어요. 위 링크를 길게 눌러 복사해 주세요.</p>
          )}
        </div>
      )}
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
