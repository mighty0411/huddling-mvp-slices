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
            <AskRound onClick={onAsk} />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="font-semibold">가족에게 물어보기</p>
              <p className="text-sm text-ink-2">링크를 보내면 가족이 필요한 걸 직접 적어요.</p>
            </div>
            <AskRound onClick={onAsk} />
          </div>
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

// 가족에게 묻기 원형 버튼 (2026-12-21 사용자 결정): 글은 왼쪽, 오른쪽에 48px 주색 동그라미(3D 느낌 사람 캐릭터) + 오른쪽 아래 작은 + 표시.
// 글자가 없는 버튼이라 화면 읽기용 이름(aria-label)을 붙여요.
function AskRound({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="가족에게 묻기"
      title="가족에게 묻기"
      className="relative grid size-12 shrink-0 place-items-center rounded-full bg-brand text-paper transition-colors hover:bg-brand-hover"
    >
      {/* 3D 느낌 사람 캐릭터 (2026-12-21 사용자 결정): 그라데이션으로 빛과 그림자를 넣어 둥글게 보여요 */}
      <svg aria-hidden viewBox="0 0 48 48" className="size-12 overflow-hidden rounded-full">
        <defs>
          <radialGradient id="ask-skin" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#FFE9D6" />
            <stop offset="0.6" stopColor="#F9C9A2" />
            <stop offset="1" stopColor="#E3A27A" />
          </radialGradient>
          <radialGradient id="ask-hair" cx="0.35" cy="0.25" r="0.8">
            <stop offset="0" stopColor="#6B4A3A" />
            <stop offset="1" stopColor="#2E1D16" />
          </radialGradient>
          <linearGradient id="ask-shirt" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#C9D1FF" />
          </linearGradient>
        </defs>
        <path d="M8 50c0-9 7-14.5 16-14.5S40 41 40 50z" fill="url(#ask-shirt)" />
        <path d="M20.5 33h7v4.5a3.5 3.5 0 0 1-7 0z" fill="#E3A27A" />
        <circle cx="24" cy="23" r="10" fill="url(#ask-skin)" />
        <path d="M13.6 22.5C13 15 17.8 11 24 11s11 4 10.4 11.5c-1.6-3.6-5.4-5.4-10.4-5.4s-8.8 1.8-10.4 5.4z" fill="url(#ask-hair)" />
        <ellipse cx="20" cy="24.5" rx="1.3" ry="1.6" fill="#2B1B14" />
        <ellipse cx="28" cy="24.5" rx="1.3" ry="1.6" fill="#2B1B14" />
        <circle cx="20.5" cy="24" r="0.45" fill="#fff" />
        <circle cx="28.5" cy="24" r="0.45" fill="#fff" />
        <path d="M21.5 28.4q2.5 1.9 5 0" stroke="#B5654A" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <ellipse cx="17.6" cy="27.6" rx="1.8" ry="1.1" fill="#FF9DB0" opacity="0.6" />
        <ellipse cx="30.4" cy="27.6" rx="1.8" ry="1.1" fill="#FF9DB0" opacity="0.6" />
        <ellipse cx="20.5" cy="17.5" rx="3.5" ry="1.6" fill="#fff" opacity="0.25" />
      </svg>
      <span aria-hidden className="absolute -right-0.5 -bottom-0.5 grid size-5 place-content-center rounded-full bg-ink text-paper ring-2 ring-paper">
        <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M5 2v6M2 5h6" />
        </svg>
      </span>
    </button>
  );
}
