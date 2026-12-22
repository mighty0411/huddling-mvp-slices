// 장보기 목록 (/list)
// S5: 점검 완료 후 이번 장보기 물건 이름만 보여 줘요 (docs/slices.md S5 완료 조건).
// S6: 진행 중인 장보기가 있으면 맨 위에 "가족에게 묻기" 버튼.
// S8: 물건마다 "나" / "가족" 표시 + 체크 칸.
// S9: 목록 아래 입력 칸 1개로 가끔 사는 물건을 직접 적어요 ("직접" 표시).
// S10: 맨 아래 "장보기 완료" 버튼. 끝낸 직후(?done=1)에는 "수고했어요!" 안내.
// 2026-12-20: 목록 아래 "자주 사는 물건에서 고르기"(/list/add, 더한 뒤 ?added=N 안내), S11: 물건마다 빼기(⊖) + 되돌리기.
import { Suspense } from "react";
import NeedStart from "@/app/need-start";
import LoadError from "@/app/load-error";
import Link from "next/link";
import EmptyCard from "./empty-card";
import { createClient } from "@/lib/supabase/server";
import ShareButton from "./share-button";
import ItemList, { type ListItem } from "./item-list";
import ManualForm from "./manual-form";
import AddedToast from "./added-toast";
import ListSkeleton from "./list-skeleton";
import { PAGE_HINTS } from "../page-hints";

export default function ListPage({ searchParams }: PageProps<"/list">) {
  return (
    <main className="page page-tinted">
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
    return <NeedStart />;
  }

  // 내 진행 중(open) 장보기와 그 물건을 함께 읽어요. 다른 사람 것은 RLS가 막아요.
  const { data: trips, error } = await supabase
    .from("shopping_trips")
    .select("id, share_token, shared_at, trip_items(id, name, source, checked, removed, created_at)")
    .eq("status", "open")
    .limit(1);

  if (error) {
    return <LoadError href="/list" />;
  }

  const { done, added, at } = await searchParams;
  const trip = trips[0];
  if (!trip) {
    // S10: 방금 장보기를 끝냈으면 인사와 다음 점검 링크를 보여 줘요.
    if (done === "1") {
      return (
        <EmptyCard
          art="bag"
          title="수고했어요!"
          desc="다음 장보기 때 다시 점검해요."
          href="/check"
          cta="점검하러 가기"
        />
      );
    }
    return (
      <EmptyCard
        art="memo"
        title="먼저 점검을 해 주세요"
        desc="점검에서 고른 물건이 장보기 목록이 돼요."
        href="/check"
        cta="점검하러 가기"
      />
    );
  }

  // S11: 뺀 물건(removed)은 보여 주지 않아요.
  const items = (trip.trip_items as (ListItem & { created_at: string; removed: boolean })[])
    .filter((it) => !it.removed)
    .sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id),
  );

  return (
    <>
      {/* 할 일 한 줄은 장보기 중일 때만. '수고했어요!'·'먼저 점검을 해 주세요' 카드에는 맞지 않는 말이라 없어요 (2026-12-22 사용자 요청) */}
      <div className="page-head">
        <p className="page-hint">{PAGE_HINTS.list}</p>
      </div>
      {/* 가족에게 묻기는 회색 카드 하나로 묶어 목록과 나눠요. 보낸 뒤엔 한 줄로 작아져요 (2026-12-20). */}
      <ShareButton tripId={trip.id} shareToken={trip.share_token} shared={!!trip.shared_at} variant="card" />
      {/* 비었을 때 안내도 ItemList가 보여 줘요 (마지막 물건을 빼도 '되돌리기'가 남게). */}
      <ItemList tripId={trip.id} items={items.map(({ id, name, source, checked }) => ({ id, name, source, checked }))} />
      {/* 자주 사는 물건에서 더하고 돌아왔을 때 토스트 (2026-12-21). 화면이 예전 상태를 기억해도
          key가 바뀌면 새로 떠요 */}
      {typeof added === "string" && /^\d+$/.test(added) && (
        <AddedToast
          key={`${added}-${typeof at === "string" ? at : ""}`}
          message={added === "0" ? "고른 물건은 이미 목록에 있어요." : `${added}개를 목록에 더했어요.`}
        />
      )}
      {/* 목록 아래는 두 묶음 (2026-12-20: 버튼이 다 같아 보여서 뭘 할지 몰랐어요)
          1) 빠진 물건 더하기 (하고 싶을 때만): 이름 적기 + 오른쪽 작은 링크 '자주 사는 물건에서 고르기'
          2) '장보기 완료'는 하단 탭 위 고정 줄로 옮겼어요 (ItemList → FinishButton) */}
      <ManualForm
        tripId={trip.id}
        aside={
          <Link
            href="/list/add"
            className="-my-2 inline-flex min-h-11 shrink-0 items-center gap-0.5 text-sm font-semibold text-ink-2 underline underline-offset-4 transition-colors hover:text-ink"
          >
            자주 사는 물건에서 고르기
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        }
      />
      {/* 맨 아래 내용이 '장보기 완료' 고정 줄에 가려지지 않게 빈자리 */}
      <div aria-hidden className="h-16 flex-none" />
    </>
  );
}

