// 장보기 목록 (/list)
// S5: 점검 완료 후 이번 장보기 물건 이름만 보여 줘요 (docs/slices.md S5 완료 조건).
// S6: 진행 중인 장보기가 있으면 맨 위에 "가족에게 묻기" 버튼.
// S8: 물건마다 "나" / "가족" 표시 + 체크 칸.
// S9: 목록 아래 입력 칸 1개로 가끔 사는 물건을 직접 적어요 ("직접" 표시).
// S10: 맨 아래 "장보기 완료" 버튼. 끝낸 직후(?done=1)에는 "수고했어요!" 안내.
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ShareButton from "./share-button";
import ItemList, { type ListItem } from "./item-list";
import FinishButton from "./finish-button";
import ManualForm from "./manual-form";
import ListSkeleton from "./list-skeleton";

export default function ListPage({ searchParams }: PageProps<"/list">) {
  return (
    <main className="page">
      {/* 화면 제목(h1)은 맨 위 헤더에 있어요 (app/page-header.tsx). */}
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<ListSkeleton />}>
        <List searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function List({ searchParams }: { searchParams: PageProps<"/list">["searchParams"] }) {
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

  // 내 진행 중(open) 장보기와 그 물건을 함께 읽어요. 다른 사람 것은 RLS가 막아요.
  const { data: trips, error } = await supabase
    .from("shopping_trips")
    .select("id, share_token, trip_items(id, name, source, checked, created_at)")
    .eq("status", "open")
    .limit(1);

  if (error) {
    return <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  const trip = trips[0];
  if (!trip) {
    // S10: 방금 장보기를 끝냈으면 인사와 다음 점검 링크를 보여 줘요.
    const { done } = await searchParams;
    if (done === "1") {
      return (
        <div className="panel">
          <p className="text-lg font-bold">수고했어요! 다음 장보기 때 점검해요</p>
          <Link href="/check" className="btn-secondary">
            점검하러 가기
          </Link>
        </div>
      );
    }
    return (
      <div className="panel">
        <p className="font-semibold">먼저 점검을 해 주세요</p>
        <Link href="/check" className="btn-primary">
          점검하러 가기
        </Link>
      </div>
    );
  }

  const items = [...(trip.trip_items as (ListItem & { created_at: string })[])].sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id),
  );

  return (
    <>
      <ShareButton tripId={trip.id} shareToken={trip.share_token} />
      {items.length === 0 ? (
        <p className="panel lead">아직 물건이 없어요. 가족에게 물어보거나 다음 점검 때 골라 보세요.</p>
      ) : (
        <ItemList
          items={items.map(({ id, name, source, checked }) => ({ id, name, source, checked }))}
        />
      )}
      <ManualForm tripId={trip.id} />
      <FinishButton tripId={trip.id} uncheckedCount={items.filter((it) => !it.checked).length} />
    </>
  );
}
