"use client";

// 맨 위 헤더 - docs/design.md 4번 화면 패턴 '헤더'
// - 장보는 사람 화면(점검, 장보기 목록, 장보기 설정, 자주 사는 물건): 지금 화면 이름을 보여 줘요. 이 글자가 화면 제목(h1)이에요.
// - 처음 화면(/)과 가족 링크 화면(/f/...): 처음 보는 사람도 무슨 서비스인지 알 수 있게 서비스 이름을 보여 줘요.
import { usePathname, useRouter } from "next/navigation";

// 화면 이름 (2026-12-20: 헤더에는 이름만 작게. '이 화면에서 할 일'은 각 화면 내용 맨 위에 있어요 → app/page-hints.ts)
const titles: Record<string, string> = {
  "/check": "점검",
  "/list": "장보기 목록",
  "/list/add": "자주 사는 물건에서 고르기",
  "/settings": "장보기 설정",
  "/items": "자주 사는 물건",
};

// 뒤로가기(←)를 보여 줄 화면과, 앞 화면 기록이 없을 때 갈 곳 (2026-12-20 사용자 요청).
// 자주 사는 물건은 장보기 설정이나 점검에서 들어오는 '안쪽 화면'이라 돌아갈 길이 보여야 해요.
const backFallback: Record<string, string> = {
  "/items": "/settings",
};

function BackButton({ fallback }: { fallback: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="뒤로"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className="-ml-3 grid size-11 place-items-center rounded-xl text-ink transition-colors hover:bg-paper-2"
    >
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  );
}

export function Brand() {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden className="size-3 rounded-full bg-cyan ring-1 ring-ink/80" />
      <span className="text-[0.9375rem] font-bold tracking-[-0.02em]">챙겨와</span>
      {/* 설명 줄: 이름만으로는 무엇을 하는지 모를 수 있어서 옆에 함께 보여 줘요 */}
      <span className="text-[0.8125rem] text-ink-2">장보기 직전 1분 점검</span>
    </div>
  );
}

export default function PageHeader() {
  const pathname = usePathname();
  const title = titles[pathname];
  const fallback = backFallback[pathname];

  return title ? (
    <div className="flex items-center gap-1">
      {fallback && <BackButton fallback={fallback} />}
      <h1 className="text-[1.0625rem] leading-tight font-bold tracking-[-0.01em]">{title}</h1>
    </div>
  ) : (
    <Brand />
  );
}
