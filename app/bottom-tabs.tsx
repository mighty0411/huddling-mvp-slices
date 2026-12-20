"use client";

// 하단 탭 3칸 (점검 · 장보기 목록 · 장보기 설정) - docs/design.md 3번 '하단 탭'
// - 장보는 사람 화면에만 보여요.
// - 점검 화면에서 물건 고르는 중에는 숨겨요. 아래에 붙은 '점검 완료' 버튼과 겹치지 않게요.
//   (화면에 data-hide-tabs가 있으면 아래 HIDE_WHEN_PICKING 클래스로 숨겨요.)
// - 가족 링크 화면(/f/...)에는 절대 보이지 않아요. 가족은 링크로 물건만 넣어요 (PRD 지킬 것 1).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// 가족이 넣은 새 물건 점 (2026-12-21)
// - 진행 중 장보기에 가족이 넣은 물건 중, 장보기 목록을 마지막으로 본 뒤에 들어온 게 있으면 탭에 빨간 점.
// - '마지막으로 본 시각'은 이 휴대폰 브라우저에만 저장해요 (DB 변경 없음).
// - 화면을 옮길 때마다 확인해요 (실시간은 아님).
const SEEN_KEY = "list-seen-at";

function useNewFamilyItem(pathname: string) {
  const [hasNew, setHasNew] = useState(false);
  useEffect(() => {
    // 장보기 목록을 보고 있으면 '봤다'로 적어요. 이 탭에 있는 동안은 점을 그리지 않아요(아래 !active).
    if (pathname === "/list" || pathname.startsWith("/list/")) {
      localStorage.setItem(SEEN_KEY, new Date().toISOString());
      return;
    }
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("trip_items")
        .select("created_at, shopping_trips!inner(status)")
        .eq("source", "family")
        .eq("shopping_trips.status", "open")
        .order("created_at", { ascending: false })
        .limit(1);
      if (cancelled) return;
      const latest = data?.[0]?.created_at;
      const seen = localStorage.getItem(SEEN_KEY);
      setHasNew(!!latest && (!seen || new Date(latest) > new Date(seen)));
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);
  return hasNew;
}

// 아이콘 (2026-12-21, 시안 2 · 토스식 활성): 지금 화면 탭은 아이콘을 잉크로 꽉 채우고(on),
// 나머지는 회색 선(off). 색은 글자색(currentColor)을 따라가요.
const line = {
  viewBox: "0 0 24 24",
  className: "size-6",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};
const solid = { viewBox: "0 0 24 24", className: "size-6", "aria-hidden": true };
const WHITE = { fill: "none", stroke: "#fff", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

// 장보기 설정 아이콘의 작은 톱니 (2026-12-21): 큰 톱니를 줄이면 이가 뭉개져서, 작은 크기용으로 따로 그려요.
// 가운데 (18, 17) · 몸통 반지름 3.2 · 이 6개(길이 1.9). 뒤에 흰 테두리를 깔아 장바구니와 떨어져 보이게 해요.
const TEETH = [0, 60, 120, 180, 240, 300].map((deg) => {
  const r = (deg * Math.PI) / 180;
  const [dx, dy] = [Math.sin(r), -Math.cos(r)];
  return { x1: 18 + dx * 3, y1: 17 + dy * 3, x2: 18 + dx * 4.9, y2: 17 + dy * 4.9 };
});
function SmallGear({ solid }: { solid: boolean }) {
  return (
    <g strokeLinecap="round">
      {/* 흰 테두리 (장바구니와 사이 띄우기) */}
      <circle cx="18" cy="17" r="4.6" fill="#fff" />
      {TEETH.map((t, i) => (
        <line key={`h${i}`} {...t} stroke="#fff" strokeWidth={4.4} />
      ))}
      {/* 톱니 */}
      {TEETH.map((t, i) => (
        <line key={i} {...t} stroke="currentColor" strokeWidth={2.2} />
      ))}
      <circle cx="18" cy="17" r="3.2" fill={solid ? "currentColor" : "#fff"} stroke="currentColor" strokeWidth={1.8} />
      <circle cx="18" cy="17" r="1.1" fill={solid ? "#fff" : "currentColor"} />
    </g>
  );
}

const tabs = [
  {
    href: "/check",
    label: "점검",
    match: (p: string) => p === "/check",
    // 동그라미 체크
    on: (
      <svg {...solid}>
        <circle cx="12" cy="12" r="9.5" fill="currentColor" />
        <path d="M7.8 12.2l2.8 2.8 5.6-6" strokeWidth={2.2} {...WHITE} />
      </svg>
    ),
    off: (
      <svg {...line}>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.2l2.7 2.7 5.3-5.6" />
      </svg>
    ),
  },
  {
    href: "/list",
    label: "장보기 목록",
    match: (p: string) => p === "/list" || p.startsWith("/list/"),
    // 체크 목록
    on: (
      <svg {...solid}>
        <rect x="2.5" y="3" width="19" height="18" rx="4.5" fill="currentColor" />
        <path d="M6.5 8.5l1.3 1.3 2.4-2.6M6.5 15l1.3 1.3 2.4-2.6M12.5 8.8H17.5M12.5 15.3H17.5" strokeWidth={1.9} {...WHITE} />
      </svg>
    ),
    off: (
      <svg {...line}>
        <rect x="3" y="3.5" width="18" height="17" rx="4" />
        <path d="M6.8 8.6l1.2 1.2 2.2-2.4M6.8 15l1.2 1.2 2.2-2.4M12.6 8.8h4.6M12.6 15.3h4.6" />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "장보기 설정",
    // 자주 사는 물건(/items)도 장보기 설정 탭 안에 있어요.
    match: (p: string) => p.startsWith("/settings") || p === "/items",
    // 장바구니 + 작은 톱니 (2026-12-21: 톱니만 있으면 '무엇의 설정'인지 안 보여서 장바구니와 묶었어요)
    on: (
      <svg {...solid}>
        <path d="M2.5 9h15l-1.4 8a2.6 2.6 0 0 1-2.6 2.2H6.5A2.6 2.6 0 0 1 3.9 17z" fill="currentColor" />
        <path d="M6.2 9l2.6-5M13.8 9l-2.6-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
        <SmallGear solid />
      </svg>
    ),
    off: (
      <svg {...line}>
        <path d="M3 9.5h14l-1.3 7.4a2.4 2.4 0 0 1-2.4 2H6.7a2.4 2.4 0 0 1-2.4-2z" />
        <path d="M6.5 9.5l2.4-4.8M13.5 9.5l-2.4-4.8" />
        <SmallGear solid={false} />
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
  const hasNewFamily = useNewFamilyItem(pathname);
  if (isHidden(pathname)) return null;
  // 물건 고르는 화면(점검, 장보기 중 더 고르기)에서만 봐요.
  const hideWhenPicking = pathname === "/check" || pathname === "/list/add" ? HIDE_WHEN_PICKING : "";

  return (
    <>
      {/* 탭이 화면 아래를 덮으니, 그만큼 빈자리를 만들어 마지막 내용이 가려지지 않게 해요. */}
      <div aria-hidden className={`h-[calc(4.75rem+env(safe-area-inset-bottom))] flex-none ${hideWhenPicking}`} />
      {/* 2026-12-21: 토스처럼 위 모서리 16px 둥글게 + 위쪽만 옅은 그림자 (위 선 대신 그림자로 바탕과 구분) */}
      <nav aria-label="화면 이동" className={`fixed inset-x-0 bottom-0 z-10 rounded-t-2xl bg-paper shadow-[0_-2px_12px_rgb(0_17_20/0.07)] ${hideWhenPicking}`}>
        <ul className="mx-auto grid max-w-md grid-cols-3 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {tabs.map((t) => {
            const active = t.match(pathname);
            const dot = t.href === "/list" && hasNewFamily && !active;
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  aria-label={dot ? `${t.label}, 가족이 넣은 새 물건 있음` : undefined}
                  className={
                    active
                      ? "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.75rem] font-bold text-ink"
                      : "flex min-h-14 flex-col items-center justify-center gap-1 text-[0.75rem] font-medium text-ink-3"
                  }
                >
                  <span className="relative grid h-8 w-14 place-items-center">
                    {active ? t.on : t.off}
                    {/* 가족이 넣은 새 물건 점: 아이콘 오른쪽 위, 밝은 시스템 빨강(#FF3B30) + 흰 테두리 (2026-12-21) */}
                    {dot && (
                      <span aria-hidden className="absolute top-0.5 right-3.5 size-2.5 rounded-full border-2 border-paper bg-[#ff3b30]" />
                    )}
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
