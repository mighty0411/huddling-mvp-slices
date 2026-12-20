// 장보기 중에 '자주 사는 물건에서 고르기' (/list/add, 2026-12-20)
// 점검 화면과 같은 고르기 칸이에요. 이미 목록에 있는 물건은 흐리게 '목록에 있음'.
import { Suspense } from "react";
import { PAGE_HINTS } from "@/app/page-hints";
import Link from "next/link";
import EmptyCard from "../empty-card";
import { createClient } from "@/lib/supabase/server";
import AddForm from "./add-form";
import CheckSkeleton from "@/app/check/check-skeleton";

export default function AddPage() {
  return (
    <main className="page">
      <p className="page-hint">{PAGE_HINTS.listAdd}</p>
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<CheckSkeleton showHint={false} />}>
        <Add />
      </Suspense>
    </main>
  );
}

async function Add() {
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

  const [{ data: items, error: itemsError }, { data: trips, error: tripError }] = await Promise.all([
    supabase.from("frequent_items").select("id, name").order("created_at").order("id"),
    supabase.from("shopping_trips").select("id, trip_items(name, removed)").eq("status", "open").limit(1),
  ]);

  if (itemsError || tripError || !items || !trips) {
    return (
      <div className="flex flex-col gap-5">
        <p className="msg-error">불러오지 못했어요.</p>
        <a href="/list/add" className="btn-secondary">
          다시 불러오기
        </a>
      </div>
    );
  }

  // 진행 중인 장보기가 없으면 더할 곳이 없어요: 점검부터.
  if (trips.length === 0) {
    return (
      <EmptyCard
        img="/oz-smile-192.webp"
        title="먼저 점검을 해 주세요"
        desc="점검에서 고른 물건이 장보기 목록이 돼요."
        href="/check"
        cta="점검하러 가기"
        primary
      />
    );
  }

  const inList = (trips[0].trip_items as { name: string; removed: boolean }[])
    .filter((i) => !i.removed)
    .map((i) => i.name);

  return (
    <div className="flex flex-col gap-5" data-hide-tabs>
      <AddForm items={items as { id: string; name: string }[]} inList={inList} />
    </div>
  );
}
