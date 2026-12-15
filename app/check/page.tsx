// S5. 장보는 사람이 자주 사는 물건을 훑고 점검을 완료한다 (docs/slices.md)
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CheckForm from "./check-form";

export default function CheckPage() {
  return (
    <main className="page">
      {/* 화면 제목(h1)은 맨 위 헤더에 있어요 (app/page-header.tsx). */}
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<p className="loading">불러오는 중…</p>}>
        <Check />
      </Suspense>
    </main>
  );
}

// 점검 화면은 하단 탭을 숨기니, 장보기 목록으로 바로 가는 길을 둬요.
// 이미 점검한 상태에서는 안내 상자의 '장보기 목록 보기' 버튼과 겹쳐서 보여 주지 않아요.
function BackToList() {
  return (
    <Link href="/list" className="back-link">
      장보기 목록으로
    </Link>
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
    return (
      <>
        <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>
        <BackToList />
      </>
    );
  }

  if (openTrips.length > 0) {
    return (
      <div className="panel">
        <p className="font-semibold">이번 장보기는 이미 점검했어요</p>
        <Link href="/list" className="btn-secondary">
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
    return (
      <>
        <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>
        <BackToList />
      </>
    );
  }

  return (
    <>
      <p className="lead">떨어진 물건을 눌러 주세요.</p>
      <CheckForm items={items as { id: string; name: string }[]} />
      <BackToList />
    </>
  );
}
