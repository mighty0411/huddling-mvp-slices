"use client";
// S6. "가족에게 묻기" 버튼 (D13)
// - 휴대폰: 공유하기 창을 열어요 (여기서 카카오톡 고르기)
// - 컴퓨터나 공유하기 창이 없는 기기: 누르자마자 메시지+링크를 복사하고 "링크를 복사했어요"만 보여 줘요.
//   (2026-12-20: 주소 글자는 읽을 일이 없고 목록을 여는 열쇠라 숨겨요. 복사가 막혔을 때만 주소를 보여 줘요.)
// - 2026-12-20: 장보기 목록(variant "card")에서는 목록과 섞이지 않게 회색 카드 하나로 묶어요.
//   보내기 전: 제목 + 설명 한 줄 + 큰 버튼 / 보낸 뒤: "가족에게 물어봤어요" + 작은 '가족에게 묻기' 한 줄
import { useEffect, useState } from "react";
import { markShared } from "./actions";

const MESSAGE = "이번에 장 보러 가요. 뭐 사 올까요? 👉";

export default function ShareButton({
  tripId,
  shareToken,
  variant = "primary",
  shared = false,
}: {
  tripId: string;
  shareToken: string;
  // 이미 링크를 보냈는지 (shopping_trips.shared_at). 보냈으면 작은 '가족에게 묻기'로 보여요.
  shared?: boolean;
  // 점검 화면에서는 '장보기 목록 보기'가 주 버튼이라 테두리 버튼으로 써요.
  // 장보기 목록은 "card": 회색 카드 안에 묶어서 목록과 나눠 보여요.
  variant?: "primary" | "secondary" | "card";
}) {
  // 복사 결과. 실패했을 때만 주소(link)를 보여 줘서 직접 복사하게 해요.
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [link, setLink] = useState<string | null>(null);

  // 복사 성공 안내는 토스트로 3초 보여 주고 사라져요 (빼기 '취소' 토스트와 같은 모양).
  useEffect(() => {
    if (copied !== "ok") return;
    const t = setTimeout(() => setCopied(""), 3000);
    return () => clearTimeout(t);
  }, [copied]);

  async function copyLink(url: string) {
    const text = `${MESSAGE} ${url}`;
    setLink(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      // 브라우저가 새 복사 방식을 막으면, 예전 방식으로 한 번 더 시도해요.
      if (copyOldWay(text)) {
        setCopied("ok");
      } else {
        setCopied("fail");
        setLink(url);
      }
    }
  }

  function onAsk() {
    const url = `${window.location.origin}/f/${shareToken}`;
    const text = `${MESSAGE} ${url}`;

    // 버튼을 누른 것 = 링크를 보낸 것 (D17). 기다리지 않고 바로 공유하기 창을 열어요.
    void markShared(tripId);

    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (isPhone && typeof navigator.share === "function") {
      navigator.share({ text }).catch((err: unknown) => {
        // 사용자가 그냥 닫은 경우(AbortError)는 그대로 두고, 다른 문제면 복사로 대신해요.
        if (!(err instanceof DOMException && err.name === "AbortError")) void copyLink(url);
      });
      return;
    }
    void copyLink(url);
  }

  // 복사 결과 안내. 실패했을 때만 주소를 보여 줘요.
  const linkBox =
    copied === "ok" ? (
      <p
        role="status"
        // 아래 '장보기 완료' 줄 바로 위 (빼기 '취소' 토스트와 같은 자리)
        className="fixed inset-x-4 bottom-[calc(8.75rem+max(0.5rem,env(safe-area-inset-bottom)))] z-20 mx-auto max-w-md rounded-[14px] bg-ink/90 px-4 py-3 text-[0.9375rem] text-white"
      >
        링크를 복사했어요. 카톡에 붙여 넣어 보내세요.
      </p>
    ) : copied === "fail" && link ? (
      <div role="alert" className={`flex flex-col gap-2 rounded-xl p-4 ${variant === "card" ? "bg-paper-2" : "bg-paper"}`}>
        <p className="msg-error">복사하지 못했어요. 아래 링크를 길게 눌러 복사해 주세요.</p>
        <p data-testid="share-link" className="break-all text-sm text-ink-2 select-all">
          {link}
        </p>
      </div>
    ) : null;

  if (variant === "card") {
    return (
      <section aria-label="가족에게 묻기" className="flex flex-col gap-3 rounded-xl bg-paper p-4">
        {shared ? (
          // 글은 왼쪽, 버튼은 오른쪽. 버튼 안 왼쪽에 프로필 이미지 (2026-12-20)
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="font-semibold">가족에게 물어봤어요</p>
              <p className="text-sm text-ink-2">가족이 적으면 &lsquo;가족&rsquo;으로 보여요.</p>
            </div>
            <button
              type="button"
              onClick={onAsk}
              className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl border border-ink bg-paper pr-4 pl-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-2"
            >
              <ProfileIcon />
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
              className="btn-primary"
            >
              <ProfileIcon onCyan />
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

// 버튼 안 참여자 그림 (2026-12-21 무드보드): 사람 동그라미 2개를 겹치고, 오른쪽 아래에 작은 + 표시를 붙여
// "가족을 불러 함께 적는다"는 뜻을 보여요. 사진 기능이 없어서 그림으로 대신해요.
// onCyan: 주색 버튼 안에서는 흰 원 + 주색 사람, 흰 버튼 안에서는 주색 원 + 흰 사람
function ProfileIcon({ onCyan = false }: { onCyan?: boolean }) {
  const ring = onCyan ? "ring-brand" : "ring-paper";
  const face = (extra: string) => (
    <span className={`grid size-7 place-items-end overflow-hidden rounded-full ring-2 ${ring} ${onCyan ? "bg-paper" : "bg-brand"} ${extra}`}>
      <svg viewBox="0 0 28 28" className={`size-7 ${onCyan ? "text-brand" : "text-paper"}`} fill="currentColor">
        <circle cx="14" cy="11" r="5" />
        <path d="M4.5 28c0-5.8 4.3-9.5 9.5-9.5s9.5 3.7 9.5 9.5z" />
      </svg>
    </span>
  );
  return (
    <span aria-hidden className="relative flex shrink-0 items-center">
      {face("opacity-70")}
      {face("-ml-2.5")}
      <span
        className={`absolute -right-1 -bottom-1 grid size-3.5 place-content-center rounded-full ring-2 ${ring} bg-ink text-paper`}
      >
        <svg viewBox="0 0 10 10" className="size-2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M5 2v6M2 5h6" />
        </svg>
      </span>
    </span>
  );
}
