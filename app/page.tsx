// S1. 첫 주소(/) (docs/slices.md)
// 2026-12-22: 처음 들어오는 사람에게는 랜딩을 보여 줘요(로그인 없이, 계정도 안 만들어요).
//   [시작하기]를 누르면 /start에서 익명 로그인을 하고 점검 화면으로 가요.
// 이미 쓰고 있는 사람(로그인 정보가 있음)은 지금처럼 바로 점검 화면(/check)으로 보내요.
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Landing from "./landing";

export default function Home() {
  return (
    // 로그인 정보(쿠키)는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙).
    // 기다리는 동안은 빈 화면이에요: 이미 쓰는 사람에게 랜딩이 잠깐 비쳤다 사라지지 않게요.
    <Suspense fallback={<div className="flex-1" />}>
      <Session />
    </Suspense>
  );
}

async function Session() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/check");
  return <Landing />;
}
