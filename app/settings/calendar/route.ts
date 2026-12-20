// S4. "캘린더에 추가"를 누르면 오는 주소 (/settings/calendar)
// 내 장보는 날·나가는 시간으로 캘린더 파일(.ics)을 만들어 줘요.
// - 고른 첫 날짜부터 매주 같은 요일, 나가는 시각에 시작 (한국 시각)
// - 30분 전 알림 (D14)
// - 일정 메모에 점검 화면 주소(/check)
// - 받은 때의 요일·시각을 calendar_added_for에 적어 둬요. 설정 화면이 '넣음 / 다시 넣어야 함'을 보여 줘요 (2026-12-20).
import { createClient } from "@/lib/supabase/server";
import { WEEKDAYS, calendarKey, nextWeekdayFrom, todayInSeoul } from "../schedule";

const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new Response("먼저 처음 화면에서 시작해 주세요.", {
      status: 401,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // 내 설정만 읽어요 (RLS). 다른 사람 설정으로는 파일을 만들 수 없어요.
  const { data: setting } = await supabase
    .from("shopper_settings")
    .select("weekday, shop_time, start_date")
    .maybeSingle();
  if (!setting) {
    return new Response("먼저 장보기 요일과 시간을 저장해 주세요.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  // 캘린더에 넣은 일정을 기억해요 (내 줄만 고칠 수 있어요, RLS). 실패해도 파일은 그대로 줘요.
  await supabase
    .from("shopper_settings")
    .update({ calendar_added_for: calendarKey(setting.weekday, setting.shop_time) })
    .eq("owner_id", user.id);

  const checkUrl = `${new URL(request.url).origin}/check`;
  const ics = buildIcs({
    uid: `shopping-${user.id}@huddling-mvp-slices`,
    weekday: setting.weekday,
    shopTime: setting.shop_time,
    startDate: setting.start_date,
    checkUrl,
  });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="jangbogi.ics"',
      "Cache-Control": "no-store",
    },
  });
}

function buildIcs({
  uid,
  weekday,
  shopTime,
  startDate,
  checkUrl,
}: {
  uid: string;
  weekday: number;
  shopTime: string;
  startDate: string | null;
  checkUrl: string;
}) {
  const [h, m] = shopTime.split(":");
  // 첫 알림 날: 고른 날이 아직 안 지났으면 그 날, 아니면(또는 예전 설정이라 비어 있으면) 가장 가까운 그 요일
  const today = todayInSeoul();
  const first = startDate && startDate >= today ? startDate : nextWeekdayFrom(today, weekday);
  const start = first.replace(/-/g, ""); // YYYYMMDD
  const now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//huddling-mvp-slices//jangbogi//KO",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    // 한국 시각(서머타임 없음)
    "BEGIN:VTIMEZONE",
    "TZID:Asia/Seoul",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0900",
    "TZOFFSETTO:+0900",
    "TZNAME:KST",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${now}`,
    `DTSTART;TZID=Asia/Seoul:${start}T${h}${m}00`,
    "DURATION:PT1H",
    `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY[weekday]}`,
    // 캘린더에서 이 앱 일정인지 바로 알아보게 이름을 앞에 둬요 (2026-12-20)
    `SUMMARY:${esc(`챙겨와 · 장보러 나가기 (${WEEKDAYS[weekday]})`)}`,
    `DESCRIPTION:${esc(`나가기 전에 냉장고를 보며 1분 점검해요.\n점검하기: ${checkUrl}`)}`,
    `URL:${checkUrl}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc("30분 뒤 장보러 나가요. 1분 점검하고 가세요")}`,
    "TRIGGER:-PT30M", // 나가기 30분 전
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

// 캘린더 글자 규칙: 쉼표·세미콜론·역슬래시·줄바꿈은 앞에 \를 붙여요
function esc(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

// 캘린더 파일은 한 줄이 75바이트를 넘으면 접어야 해요 (한글은 한 글자 3바이트)
function fold(line: string) {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "";
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // 이어지는 줄은 맨 앞 공백 1바이트
    if (bytes + b > limit) {
      out.push(cur);
      cur = "";
      bytes = 0;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}
