// 장보기 설정 (/settings) - S4 (docs/slices.md)
// 처음: ① 장보는 날 고르기 → ② 집에서 나가는 시간 → 저장 → ③ 캘린더에 추가
// 저장됨: 같은 모양 회색 카드 3개 (2026-12-20) - 자주 사는 물건 · 장보러 나가는 때 · 캘린더 알림
import { Suspense } from "react";
import { PAGE_HINTS } from "@/app/page-hints";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SettingsSection, { CardTitle } from "./settings-form";
import { todayInSeoul } from "./schedule";
import SettingsSkeleton from "./settings-skeleton";

export default function SettingsPage() {
  return (
    <main className="page">
      {/* 화면 제목(h1) '장보기 설정'은 맨 위 헤더에 있어요 (app/page-header.tsx). 그 아래 내용 맨 위에 할 일 한 줄. */}
      <p className="page-hint">{PAGE_HINTS.settings}</p>
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<SettingsSkeleton />}>
        <Settings />
      </Suspense>
    </main>
  );
}

async function Settings() {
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

  // 내 설정과 내 자주 사는 물건 개수만 읽어요. 다른 사람 것은 RLS가 막아요.
  const [{ data: setting, error }, { count: itemCount, error: countError }] = await Promise.all([
    supabase.from("shopper_settings").select("weekday, shop_time, start_date").maybeSingle(),
    supabase.from("frequent_items").select("id", { count: "exact", head: true }),
  ]);

  if (error || countError) {
    return <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  // 오늘 날짜는 한국 날짜로 서버에서 정해서 넘겨요 (화면과 서버가 같은 날을 보게).
  return (
    <>
      {/* 자주 사는 물건 카드는 맨 위 (2026-12-16 맨 위로, 2026-12-20 다른 두 카드와 같은 회색 카드로). */}
      <section className="panel">
        <CardTitle n={setting ? 1 : undefined}>자주 사는 물건</CardTitle>
        <p className="text-xl font-bold tracking-[-0.02em]">{itemCount ?? 0}개</p>
        <p className="-mt-1.5 text-sm text-ink-2">점검 때 이 물건들을 훑어봐요.</p>
        <Link href="/items" className="btn-secondary">
          바꾸기
        </Link>
      </section>
      <SettingsSection
        today={todayInSeoul()}
        saved={setting ? { weekday: setting.weekday, time: setting.shop_time, startDate: setting.start_date } : null}
      />
    </>
  );
}
