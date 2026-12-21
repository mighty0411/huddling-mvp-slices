// S1. 장보는 사람이 처음 들어와 자동으로 로그인된다 (docs/slices.md)
// 첫 주소(/)는 '현관문'이에요 (2026-12-20): 로그인만 하고 바로 점검 화면(/check)으로 보내요.
// 예전의 "로그인됨 + 사용자 id + 메뉴" 화면은 없앴어요. 메뉴는 하단 탭이 해요.
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StartSession from "./start-session";
import CheckSkeleton from "./check/check-skeleton";

export default function Home() {
  return (
    <main className="page">
      {/* 로그인 정보(쿠키)는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<CheckSkeleton />}>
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

  // 로그인 정보가 없으면 화면에서 익명 로그인을 해요. 끝나면 StartSession이 점검으로 보내요.
  if (!user) return <StartSession />;

  // 이미 로그인한 사람은 바로 점검 화면으로 (이미 점검했으면 그 화면이 요약을 보여 줘요).
  redirect("/check");
}
