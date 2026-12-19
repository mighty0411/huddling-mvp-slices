"use client";

// 하단 탭 3칸 (점검 · 장보기 목록 · 장보기 설정) - docs/design.md 3번 '하단 탭'
// - 장보는 사람 화면에만 보여요.
// - 점검 화면에서 물건 고르는 중에는 숨겨요. 아래에 붙은 '점검 완료' 버튼과 겹치지 않게요.
//   (화면에 data-hide-tabs가 있으면 아래 HIDE_WHEN_PICKING 클래스로 숨겨요.)
// - 가족 링크 화면(/f/...)에는 절대 보이지 않아요. 가족은 링크로 물건만 넣어요 (PRD 지킬 것 1).
import Link from "next/link";
import { usePathname } from "next/navigation";

const iconProps = {
  viewBox: "0 0 24 24",
  className: "size-6",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const tabs = [
  {
    href: "/check",
    label: "점검",
    match: (p: string) => p === "/check",
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="4" width="16" height="16" rx="4" />
        <path d="M8.5 12.5l2.5 2.5 4.5-5.5" />
      </svg>
    ),
  },
  {
    href: "/list",
    label: "장보기 목록",
    match: (p: string) => p === "/list" || p.startsWith("/list/"),
    icon: (
      <svg {...iconProps}>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth={3} />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "장보기 설정",
    // 자주 사는 물건(/items)도 장보기 설정 탭 안에 있어요.
    match: (p: string) => p.startsWith("/settings") || p === "/items",
    icon: (
      <svg {...iconProps}>
        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </svg>
    ),
  },
];

// 점검 화면에서 물건 고르는 중(data-hide-tabs가 있을 때)에만 숨겨요.
// 2026-12-20 고침: Next.js는 다른 탭으로 옮겨 가도 앞 화면(점검)을 안 보이게 남겨 둬요.
// 그래서 '화면 어딘가에 있으면'만 보면 장보기 목록에서도 탭이 사라졌어요. 이제 지금 주소가 /check일 때만 봐요.
const HIDE_WHEN_PICKING = "[body:has([data-hide-tabs])_&]:hidden";

function isHidden(pathname: string) {
  return pathname.startsWith("/f/") || pathname.startsWith("/drafts");
}

export default function BottomTabs() {
  const pathname = usePathname();
  if (isHidden(pathname)) return null;
  // 물건 고르는 화면(점검, 장보기 중 더 고르기)에서만 봐요.
  const hideWhenPicking = pathname === "/check" || pathname === "/list/add" ? HIDE_WHEN_PICKING : "";

  return (
    <>
      {/* 탭이 화면 아래를 덮으니, 그만큼 빈자리를 만들어 마지막 내용이 가려지지 않게 해요. */}
      <div aria-hidden className={`h-[calc(4.75rem+env(safe-area-inset-bottom))] flex-none ${hideWhenPicking}`} />
      <nav aria-label="화면 이동" className={`fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper/95 backdrop-blur-sm ${hideWhenPicking}`}>
        <ul className="mx-auto grid max-w-md grid-cols-3 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {tabs.map((t) => {
            const active = t.match(pathname);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.75rem] font-bold text-ink"
                      : "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.75rem] font-medium text-ink-3"
                  }
                >
                  <span
                    className={
                      active
                        ? "grid h-8 w-14 place-items-center rounded-full bg-cyan"
                        : "grid h-8 w-14 place-items-center"
                    }
                  >
                    {t.icon}
                  </span>
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
