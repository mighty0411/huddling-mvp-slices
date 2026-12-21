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
        className="fixed inset-x-4 bottom-[calc(8.75rem+max(0.5rem,env(safe-area-inset-bottom)))] z-20 mx-auto max-w-md rounded-xl bg-ink/90 px-4 py-3 text-[0.9375rem] text-white"
      >
        링크를 복사했어요. 카톡에 붙여 넣어 보내세요.
      </p>
    ) : copied === "fail" && link ? (
      <div role="alert" className={`flex flex-col gap-2 rounded-2xl p-4 ${variant === "card" ? "bg-paper-2" : "bg-paper"}`}>
        <p className="msg-error">복사하지 못했어요. 아래 링크를 길게 눌러 복사해 주세요.</p>
        <p data-testid="share-link" className="break-all text-sm text-ink-2 select-all">
          {link}
        </p>
      </div>
    ) : null;

  if (variant === "card") {
    return (
      // 2026-12-21: 글자 길이만큼 좁혔다가, 같은 날 사용자 요청으로 다시 화면 가로 가득
      <section aria-label="가족에게 묻기" className="flex flex-col gap-3 rounded-2xl bg-paper p-4">
        {/* 카드 전체가 버튼 (2026-12-21 사용자 결정): 글을 눌러도, 오즈를 눌러도 링크를 복사해요 */}
        <button
          type="button"
          onClick={onAsk}
          className="group -m-4 flex items-center justify-between gap-3 rounded-2xl p-4 text-left ring-ink transition-shadow hover:ring-1"
        >
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-semibold">{shared ? "가족에게 물어봤어요" : "가족에게 뭐 살지 물어보세요"}</span>
            <span className="text-sm text-ink-2">{shared ? "누르면 링크를 다시 복사해요" : "링크를 보내면 가족이 적어요"}</span>
          </span>
          {/* 2026-12-21 사용자 결정(시안 A): 점선 원 아래 '보내기' 글자로 누르면 무엇을 하는지 알려 줘요 */}
          <span className="flex shrink-0 flex-col items-center gap-1">
            <AskRound pulse={!shared} />
            <span className="text-[0.8125rem] font-semibold text-ink-3">보내기</span>
          </span>
        </button>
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

// 가족에게 묻기 원형 그림 (2026-12-21 사용자 결정, 시안 ③): 48px 회색 점선 원 + 가운데 +.
// "비어 있는 가족 자리에 사람을 더한다"는 뜻. 누르는 건 카드 전체 버튼이라, 이건 그림만 보여 줘요.
// 2026-12-21 사용자 요청: 누르도록 이끄는 움직임. 처음엔 점선이 돌았는데, 같은 날 "돌지 말고 가끔 커지는 모션만"으로 바꿨어요.
// 4초에 한 번 원 전체(회색·점선·+)가 8% 커졌다 돌아와요 (app/globals.css의 ask-pulse).
// 링크를 보낸 뒤(pulse=false)에는 멈춰요. '움직임 줄이기'를 켠 휴대폰에서도 멈춰 있어요.
function AskRound({ pulse }: { pulse: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className={`size-12 shrink-0 ${pulse ? "motion-safe:animate-[ask-pulse_4s_ease-in-out_infinite]" : ""}`}>
      {/* 2026-12-21 사용자 요청: 원 안을 연한 회색(paper-2)으로 채워요 */}
      <circle cx="24" cy="24" r="22.5" className="fill-paper-2" />
      <circle
        cx="24"
        cy="24"
        r="22.5"
        fill="none"
        stroke="#A1A6B3"
        strokeWidth="1.6"
        // 둘레를 144로 보고 4+4씩 = 점선 18칸이 고르게 딱 떨어져요 (전 4 3.5는 한 곳에 잘린 점선이 생겼어요).
        pathLength={144}
        strokeDasharray="4 4"
      />
      <path d="M24 16.5v15M16.5 24h15" stroke="#6B7080" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
