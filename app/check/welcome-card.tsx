"use client";

// 처음 온 사람에게만 점검 화면 맨 위에 보이는 안내 카드 (2026-12-21 사용자 결정, 시안 A)
// - "처음 와서 뭘 해야 할지 모르겠다"는 의견으로 넣었어요. 실제 쓰는 순서대로 4단계.
// - [알겠어요]를 누르면 바로 사라지고 다시 나오지 않아요.
// - '봤다'는 표시는 이 휴대폰 브라우저에만 저장해요 (DB 변경 없음, 하단 탭 빨간 점과 같은 방식).
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const SEEN_KEY = "welcome-seen";

const STEPS = [
  { title: "떨어진 물건 고르기", desc: "아래 목록에서 다 떨어진 것만 눌러요." },
  { title: "가족에게 빠진 것 묻기", desc: "링크를 보내면 가족이 사 올 것을 넣어 줘요." },
  { title: "마트에서 담으며 체크", desc: "장보기 목록에서 담을 때마다 눌러요." },
  // 2026-12-21: 끝내야 다음 점검을 할 수 있다는 걸 처음부터 알 수 있게 (다음 할 일 카드 ④와 같은 문구)
  { title: "장보기 완료 누르기", desc: "끝내야 다음 장보기 때 다시 점검할 수 있어요." },
];

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function WelcomeCard() {
  // 서버에서는 '봤다'로 쳐서 그리지 않아요. 브라우저에서 처음 온 사람일 때만 나타나요.
  const seen = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(SEEN_KEY) !== null,
    () => true,
  );
  const [dismissed, setDismissed] = useState(false);
  if (seen || dismissed) return null;

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-paper p-5" aria-labelledby="welcome-title">
      <div className="flex flex-col gap-1">
        <p className="text-[0.8125rem] font-semibold text-ink-2">처음 오셨나요?</p>
        <h2 id="welcome-title" className="text-xl font-bold tracking-[-0.02em]">
          챙겨와는 이렇게 써요
        </h2>
      </div>
      <ol className="flex flex-col gap-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span aria-hidden className="mt-px grid size-6 shrink-0 place-content-center rounded-full bg-paper-2 text-[0.8125rem] font-bold text-ink">
              {i + 1}
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-base font-bold">{s.title}</p>
              <p className="text-sm text-ink-2">{s.desc}</p>
            </div>
          </li>
        ))}
      </ol>
      {/* PRD: 처음 한 번 장보는 날을 정해요. 알림은 장보기 설정에서 받아요 (2026-12-21 사용자 요청으로 한 줄 더함) */}
      <p className="text-sm text-ink-2">
        장보는 날을 정하면 나가기 30분 전에 알림을 받아요.{" "}
        <Link href="/settings" className="inline-flex min-h-11 items-center font-semibold text-ink underline underline-offset-4">
          장보기 설정
        </Link>
      </p>
      <button
        type="button"
        className="btn-secondary"
        onClick={() => {
          localStorage.setItem(SEEN_KEY, new Date().toISOString());
          setDismissed(true);
        }}
      >
        알겠어요
      </button>
    </section>
  );
}
