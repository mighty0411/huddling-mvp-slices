// S5. 장보는 사람이 자주 사는 물건을 훑고 점검을 완료한다 (docs/slices.md)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CheckForm from "./check-form";

export default function CheckPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">점검</h1>
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<p className="text-gray-500">불러오는 중…</p>}>
        <Check />
      </Suspense>
      <Link href="/" className="text-sm text-gray-500 underline">
        처음으로
      </Link>
    </main>
  );
}

async function Check() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <p>
        먼저{" "}
        <Link href="/" className="underline">
          처음 화면
        </Link>
        에서 시작해 주세요.
      </p>
    );
  }

  // 진행 중인 장보기가 있으면 새로 점검하지 않아요 (한 사람당 하나).
  const { data: openTrips, error: tripError } = await supabase
    .from("shopping_trips")
    .select("id")
    .eq("status", "open")
    .limit(1);

  if (tripError) {
    return <p className="text-red-600">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  if (openTrips.length > 0) {
    return (
      <div className="flex flex-col gap-3">
        <p>이번 장보기는 이미 점검했어요</p>
        <Link href="/list" className="rounded border px-4 py-3 text-center">
          장보기 목록 보기
        </Link>
      </div>
    );
  }

  // 자주 사는 물건이 0개이면 기본 20개를 넣어요 (S2와 같은 함수, 1개 이상이면 아무것도 안 해요).
  const { error: seedError } = await supabase.rpc("seed_default_frequent_items");
  const { data: items, error: itemsError } = seedError
    ? { data: null, error: seedError }
    : await supabase
        .from("frequent_items")
        .select("id, name")
        .order("created_at")
        .order("id");

  if (itemsError || !items) {
    return <p className="text-red-600">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  return (
    <>
      <p className="text-gray-600">떨어진 물건을 눌러 주세요.</p>
      <CheckForm items={items as { id: string; name: string }[]} />
    </>
  );
}
