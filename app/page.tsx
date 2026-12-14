// S1. 장보는 사람이 처음 들어와 자동으로 로그인된다 (docs/slices.md)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import StartSession from "./start-session";

const menu = [
  { href: "/items", label: "자주 사는 물건" },
  { href: "/check", label: "점검" },
  { href: "/list", label: "장보기 목록" },
  { href: "/settings", label: "장보기 요일·시간" }, // S4
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 p-6">
      {/* 로그인 정보(쿠키)는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense
        fallback={<p className="text-center text-gray-500">준비하고 있어요…</p>}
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
      <h1 className="text-2xl font-semibold">로그인됨</h1>
      <p className="text-gray-600">
        사용자 id:{" "}
        <span data-testid="user-id" className="font-mono">
          {user.id.slice(0, 8)}
        </span>
      </p>
      <nav className="flex w-full flex-col gap-2">
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded border px-4 py-3 text-center"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
