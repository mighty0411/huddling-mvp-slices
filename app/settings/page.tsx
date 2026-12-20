// 장보기 설정 (/settings) - S4 (docs/slices.md)
// 처음: ① 장보는 날 고르기 → ② 집에서 나가는 시간 → 저장 → ③ 캘린더에 추가
// 저장됨: "매주 토요일 오후 2시 · 오후 1시 30분에 점검 알림" 카드 + 바꾸기 + 캘린더에 추가
import { Suspense } from "react";
import { PAGE_HINTS } from "@/app/page-hints";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SettingsSection from "./settings-form";
import { todayInSeoul } from "./schedule";
import SettingsSkeleton from "./settings-skeleton";

export default function SettingsPage() {
  return (
    <main className="page">
      {/* 화면 제목(h1) '장보기 설정'은 맨 위 헤더에 있어요 (app/page-header.tsx). 그 아래 내용 맨 위에 할 일 한 줄. */}
      <p className="page-hint">{PAGE_HINTS.settings}</p>
      {/* 자주 사는 물건 메뉴는 맨 위에 둬요. 맨 아래에 있으면 찾기 힘들었어요 (2026-12-16). */}
      <ul className="rows">
        <li>
          <Link href="/items" className="row justify-between font-semibold transition-colors hover:bg-paper-2">
            {/* 연필 아이콘 = 고치는 곳 (점검 화면의 같은 링크와 맞춤, 2026-12-20) */}
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="size-5 text-ink-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" />
                <path d="M13.5 6.5l3 3" />
              </svg>
              자주 사는 물건 수정
            </span>
            <svg viewBox="0 0 24 24" className="size-5 text-ink-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </li>
      </ul>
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

  // 내 설정만 읽어요. 다른 사람 것은 RLS가 막아요.
  const { data: setting, error } = await supabase
    .from("shopper_settings")
    .select("weekday, shop_time, start_date")
    .maybeSingle();

  if (error) {
    return <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  // 오늘 날짜는 한국 날짜로 서버에서 정해서 넘겨요 (화면과 서버가 같은 날을 보게).
  return (
    <SettingsSection
      today={todayInSeoul()}
      saved={setting ? { weekday: setting.weekday, time: setting.shop_time, startDate: setting.start_date } : null}
    />
  );
}
