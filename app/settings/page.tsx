// 장보기 요일·시간 (/settings) - S4 (docs/slices.md)
// 처음: 요일·시간 고르기 + 저장
// 저장됨: "토요일 오전 10시에 장을 봐요" + "캘린더에 추가"
// 바꾸기: 아래에서 다시 골라 저장
import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SettingsForm from "./settings-form";
import { scheduleSentence } from "./schedule";

export default function SettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">장보기 요일·시간</h1>
      {/* 로그인 정보(쿠키)와 DB는 요청할 때만 알 수 있어서 Suspense로 감싸요 (Cache Components 규칙). */}
      <Suspense fallback={<p className="text-gray-500">불러오는 중…</p>}>
        <Settings />
      </Suspense>
      <Link href="/" className="text-sm text-gray-500 underline">
        처음으로
      </Link>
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
    return <p className="text-red-600">불러오지 못했어요. 새로고침해 주세요.</p>;
  }

  if (!setting) {
    return (
      <>
        <p className="text-gray-600">장보기 요일과 시간을 정하면, 30분 전에 캘린더가 점검을 알려 줘요.</p>
        <SettingsForm weekday={null} shopTime={null} />
      </>
    );
  }

  return (
    <>
      <section className="flex flex-col gap-3 rounded border p-4">
        <p className="text-lg font-semibold" data-testid="schedule">
          {scheduleSentence(setting.weekday, setting.shop_time)}
        </p>
        {/* 누르면 캘린더 파일(.ics)을 받아요. 휴대폰에서는 "캘린더에 추가" 창이 떠요. */}
        <a
          href="/settings/calendar"
          className="rounded bg-black px-4 py-3 text-center font-semibold text-white"
        >
          캘린더에 추가
        </a>
        <p className="text-sm text-gray-500">
          요일·시간을 바꿨다면 캘린더에 다시 추가하고, 예전 일정은 지워 주세요.
        </p>
      </section>
      <p className="text-sm text-gray-600">
        정한 날이 아니어도 언제든{" "}
        <Link href="/check" className="underline">
          점검
        </Link>
        할 수 있어요.
      </p>
      <h2 className="font-semibold">바꾸기</h2>
      <SettingsForm weekday={setting.weekday} shopTime={setting.shop_time} />
    </>
  );
}
