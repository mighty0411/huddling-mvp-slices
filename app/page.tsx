// S1. 장보는 사람이 처음 들어와 자동으로 로그인된다 (docs/slices.md)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import StartSession from "./start-session";

// 점검은 큰 버튼 하나로, 나머지는 한 줄 메뉴로 보여 줘요.
const menu = [
  { href: "/list", label: "장보기 목록" },
  { href: "/items", label: "자주 사는 물건" },
  { href: "/settings", label: "장보기 요일·시간" }, // S4
];

export default function Home() {
  return (
    <main className="page">
      {/* 로그인 정보(쿠키)는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense
        fallback={<p className="loading">준비하고 있어요…</p>}
      >
        <Session />
      </Suspense>
    </main>
  );
}

async function Session() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 로그인 정보가 없으면 화면에서 익명 로그인을 해요.
  if (!user) return <StartSession />;

  return (
    <>
      <h1 className="page-title">로그인됨</h1>
      <p className="-mt-3 text-sm text-ink-3">
        사용자 id:{" "}
        <span data-testid="user-id" className="font-mono">
          {user.id.slice(0, 8)}
        </span>
      </p>
      <nav aria-label="메뉴" className="flex flex-col gap-3">
        <Link href="/check" className="btn-primary">
          점검
        </Link>
        <ul className="rows">
          {menu.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="row justify-between font-semibold transition-colors hover:bg-paper-2"
              >
                {item.label}
                <svg aria-hidden viewBox="0 0 16 16" className="size-4 text-ink-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3.5 10.5 8 6 12.5" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
