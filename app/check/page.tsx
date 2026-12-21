// S5. 장보는 사람이 자주 사는 물건을 훑고 점검을 완료한다 (docs/slices.md)
import { Suspense } from "react";
import NeedStart from "@/app/need-start";
import LoadError from "@/app/load-error";
import { PAGE_HINTS } from "@/app/page-hints";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CheckForm from "./check-form";
import CheckSkeleton from "./check-skeleton";
import WelcomeCard from "./welcome-card";
import NextSteps from "./next-steps";
import NextTripCard, { type LastTrip, type NextTrip } from "./next-trip-card";
import { todayInSeoul } from "@/app/settings/schedule";

export default function CheckPage() {
  return (
    <main className="page">
      {/* 화면 제목(h1)은 맨 위 헤더에 있어요 (app/page-header.tsx). */}
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      {/* 불러오는 동안은 점검 화면 모양의 뼈대를 보여 줘요 (check-skeleton.tsx). */}
      <Suspense fallback={<CheckSkeleton showTripCard />}>
        <Check />
      </Suspense>
    </main>
  );
}

async function Check() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <NeedStart />;
  }

  // 진행 중인 장보기가 있으면 새로 점검하지 않아요 (한 사람당 하나).
  // 기다리는 시간을 줄이려고, 진행 중 장보기 읽기와 기본 물건 넣기(처음 한 번만 실제로 넣어요)를 동시에 해요.
  // 2026-12-21: 맨 위 '다음 장보기' 카드용으로 장보기 설정과 가장 최근에 끝낸 장보기도 함께 읽어요 (내 것만, RLS).
  const [{ data: openTrips, error: tripError }, { error: seedError }, { data: setting }, { data: doneTrips }] = await Promise.all([
    supabase
      .from("shopping_trips")
      .select("id, checked_at, trip_items(source, checked, removed)")
      .eq("status", "open")
      .limit(1),
    supabase.rpc("seed_default_frequent_items"),
    supabase.from("shopper_settings").select("weekday, shop_time, start_date").maybeSingle(),
    supabase
      .from("shopping_trips")
      .select("finished_at, trip_items(checked, removed)")
      .eq("status", "done")
      .not("finished_at", "is", null)
      .order("finished_at", { ascending: false })
      .limit(1),
  ]);

  if (tripError) {
    return <LoadError href="/check" />;
  }

  if (openTrips.length > 0) {
    return <AlreadyChecked trip={openTrips[0] as OpenTrip} />;
  }

  // 기본 20개는 위에서 함께 넣었어요 (S2·S3 함수: 처음 한 번만 넣고, 그 뒤로는 아무것도 안 해요).
  const { data: items, error: itemsError } = seedError
    ? { data: null, error: seedError }
    : await supabase
        .from("frequent_items")
        .select("id, name")
        .order("created_at")
        .order("id");

  if (itemsError || !items) {
    return <LoadError href="/check" />;
  }

  // 카드 정보를 못 읽어도 점검은 할 수 있어야 해서, 실패하면 카드만 빼요 (오류 화면 아님).
  const next: NextTrip = setting
    ? { weekday: setting.weekday, time: setting.shop_time, startDate: setting.start_date }
    : null;
  const done = doneTrips?.[0] as { finished_at: string; trip_items: { checked: boolean; removed: boolean }[] } | undefined;
  const last: LastTrip = done
    ? { finishedAt: done.finished_at, bought: done.trip_items.filter((i) => i.checked && !i.removed).length }
    : null;

  return (
    <div className="flex flex-col gap-5" data-hide-tabs>
      {/* 다음 장보기 카드 (2026-12-21 사용자 결정, 시안 A). 처음 온 사람(설정·기록 둘 다 없음)은 안 보여요 */}
      <NextTripCard next={next} last={last} today={todayInSeoul()} />
      {/* 처음 온 사람에게만 보이는 안내 카드 (2026-12-21) */}
      <WelcomeCard />
      {/* 할 일 한 줄, 그 아래 '자주 사는 물건 더하기·빼기' (2026-12-20, 2026-12-21 '수정'에서 바꿈: 여기서 더할 수 있다는 게 안 보였어요). 이미 점검한 날에는 요약 화면이 맨 위 문장으로 대신해요. */}
      <div className="flex flex-col items-start gap-1">
        <p className="page-hint">{PAGE_HINTS.check}</p>
        <Link
          href="/items"
          className="-my-1 inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-ink-2 underline underline-offset-4 transition-colors hover:text-ink"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" />
            <path d="M13.5 6.5l3 3" />
          </svg>
          자주 사는 물건 더하기·빼기
        </Link>
      </div>
      <CheckForm items={items as { id: string; name: string }[]} />
    </div>
  );
}

type OpenTrip = {
  id: string;
  checked_at: string | null;
  trip_items: { source: "scan" | "family" | "manual"; checked: boolean; removed: boolean }[];
};

// 이미 점검한 상태: 이번 장보기 요약 (읽기만 해요, DB는 바꾸지 않아요).
// S5 약속 "이번 장보기는 이미 점검했어요" + "장보기 목록 보기"는 그대로예요.
// 가족에게 묻기는 장보기 목록에만 둬요 (2026-12-20: 두 곳에 있으면 어디서 눌러야 할지 헷갈려서).
function AlreadyChecked({ trip }: { trip: OpenTrip }) {
  // S11: 장보기 목록에서 뺀 물건은 세지 않아요.
  const items = trip.trip_items.filter((i) => !i.removed);
  const count = (source: OpenTrip["trip_items"][number]["source"]) =>
    items.filter((i) => i.source === source).length;
  const stats = [
    // 자주 사는 물건에서 고른 것(점검 + 장보기 목록의 '자주 사는 물건에서 고르기'). 2026-12-21 '점검에서 고름'에서 바꿈
    { label: "자주 사는 물건", value: count("scan") },
    { label: "가족이 넣음", value: count("family") },
    { label: "직접 적음", value: count("manual") },
  ];
  const total = items.length;
  const done = items.filter((i) => i.checked).length;

  return (
    <>
      <section className="flex flex-col gap-1">
        {/* 이미 점검한 날에는 이 문장이 화면 맨 위 설명 한 줄이에요. 그래서 같은 크기(.page-hint, 24px) (2026-12-21) */}
        <p className="page-hint">이번 장보기는 이미 점검했어요</p>
        {trip.checked_at && (
          <p className="text-[0.9375rem] text-ink-3">{formatTime(trip.checked_at)}에 점검했어요</p>
        )}
      </section>

      <ul className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          // 2026-12-21 사용자 요청: 회색 칸이 많아 다 중요해 보여서, 숫자 칸은 흰 바탕 + 회색(line) 1px 선. 회색 면은 '다음 할 일' 카드만
          <li key={s.label} className="flex flex-col gap-1 rounded-xl border border-line bg-paper px-3 py-4">
            <span className="text-[1.625rem] leading-none font-bold tabular-nums">{s.value}</span>
            <span className="text-[0.8125rem] font-semibold text-ink-2">{s.label}</span>
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-2">
        <p className="flex items-center justify-between text-[0.8125rem] font-semibold text-ink-3">
          <span>장바구니에 담음</span>
          <span className="tabular-nums text-ink">
            {done} / {total}
          </span>
        </p>
        <div className="h-2 overflow-hidden rounded-full bg-paper-2" aria-hidden>
          <div
            className="h-full rounded-full bg-ink"
            style={{ width: total ? `${(done / total) * 100}%` : "0%" }}
          />
        </div>
      </section>

      {/* 점검 뒤 무엇을 할지 알려 줘요 (2026-12-21). 예전 맨 아래 '다음 점검은 장보기 완료 뒤에…' 한 줄은 ④에 담았어요 */}
      <NextSteps />

      {/* 버튼 바로 위 말풍선: 다음 할 일 ①~④는 모두 이 버튼 너머 장보기 목록에서 해요 (2026-12-21 사용자 요청) */}
      <div className="flex flex-col items-center gap-2">
        <p className="relative rounded-lg bg-ink/90 px-3 py-2 text-[0.8125rem] font-semibold text-paper">
          다음 할 일은 여기서 해요
          <span aria-hidden className="absolute top-full left-1/2 -ml-1.5 border-x-[6px] border-t-[6px] border-x-transparent border-t-ink/90" />
        </p>
        <Link href="/list" className="btn-primary">
          장보기 목록 보기
        </Link>
      </div>
    </>
  );
}

// "12월 16일 오후 3:20" (한국 시간)
function formatTime(iso: string) {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("month")}월 ${get("day")}일 ${get("dayPeriod")} ${get("hour")}:${get("minute")}`;
}
