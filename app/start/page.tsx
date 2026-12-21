// S1. [시작하기]를 누르면 오는 곳 (2026-12-22, 랜딩에서 옮김)
// 로그인 정보가 없으면 화면에서 익명 로그인을 하고 점검 화면으로 보내요 (decisions.md D1).
// 이미 로그인한 사람은 새 계정을 만들지 않고 바로 점검 화면으로 가요.
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StartSession from "../start-session";
import CheckSkeleton from "../check/check-skeleton";

export default function StartPage() {
  return (
    <main className="page">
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

  if (!user) return <StartSession />;
  redirect("/check");
}
