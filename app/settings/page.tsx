// 장보기 요일·시간 (/settings) - S4 (docs/slices.md)
// 처음: 요일·시간 고르기 + 저장
// 저장됨: "토요일 오전 10시에 장을 봐요" + "캘린더에 추가"
// 바꾸기: 아래에서 다시 골라 저장
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "./settings-form";
import { scheduleSentence } from "./schedule";
import SettingsSkeleton from "./settings-skeleton";

export default function SettingsPage() {
  return (
    <main className="page">
      {/* 화면 제목(h1) '설정'은 맨 위 헤더에 있어요 (app/page-header.tsx). */}
      {/* 자주 사는 물건 메뉴는 맨 위에 둬요. 맨 아래에 있으면 찾기 힘들었어요 (2026-12-16). */}
      <ul className="rows">
        <li>
          <Link href="/items" className="row justify-between font-semibold transition-colors hover:bg-paper-2">
            자주 사는 물건 수정
            <svg viewBox="0 0 24 24" className="size-5 text-ink-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </li>
      </ul>
      <h2 className="text-lg font-bold">장보기 요일·시간</h2>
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
    .select("weekday, shop_time")
    .maybeSingle();

  if (error) {
    return <p className="msg-error">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  if (!setting) {
    return (
      <>
        <p className="lead">장보기 요일과 시간을 정하면, 30분 전에 캘린더가 점검을 알려 줘요.</p>
        <SettingsForm weekday={null} shopTime={null} />
      </>
    );
  }

  return (
    <>
      <section className="panel">
        <p className="text-xl font-bold tracking-[-0.02em]" data-testid="schedule">
          {scheduleSentence(setting.weekday, setting.shop_time)}
        </p>
        {/* 누르면 캘린더 파일(.ics)을 받아요. 휴대폰에서는 "캘린더에 추가" 창이 떠요. */}
        <a
          href="/settings/calendar"
          className="btn-primary"
        >
          캘린더에 추가
        </a>
        <p className="text-sm text-ink-2">
          요일·시간을 바꿨다면 캘린더에 다시 추가하고, 예전 일정은 지워 주세요.
        </p>
      </section>
      <p className="text-sm text-ink-2">
        정한 날이 아니어도 언제든{" "}
        <Link href="/check" className="underline">
          점검
        </Link>
        할 수 있어요.
      </p>
      <h2 className="mt-2 text-lg font-bold">바꾸기</h2>
      <SettingsForm weekday={setting.weekday} shopTime={setting.shop_time} primary={false} />
    </>
  );
}
