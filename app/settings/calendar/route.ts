// S4. "캘린더에 추가"를 누르면 오는 주소 (/settings/calendar)
// 내 장보기 요일·시간으로 캘린더 파일(.ics)을 만들어 줘요.
// - 매주 반복, 정한 요일·시간에 시작 (한국 시각)
// - 30분 전 알림
// - 일정 메모에 점검 화면 주소(/check)
import { createClient } from "@/lib/supabase/server";
import { WEEKDAYS } from "../schedule";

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
    .select("weekday, shop_time")
    .maybeSingle();
  if (!setting) {
    return new Response("먼저 장보기 요일과 시간을 저장해 주세요.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const checkUrl = `${new URL(request.url).origin}/check`;
  const ics = buildIcs({
    uid: `shopping-${user.id}@huddling-mvp-slices`,
    weekday: setting.weekday,
    shopTime: setting.shop_time,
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
  checkUrl,
}: {
  uid: string;
  weekday: number;
  shopTime: string;
  checkUrl: string;
}) {
  const [h, m] = shopTime.split(":");
  const start = nextDateInSeoul(weekday); // YYYYMMDD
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
    `SUMMARY:${esc(`장보기 (${WEEKDAYS[weekday]})`)}`,
    `DESCRIPTION:${esc(`장보기 전 1분 점검할 시간이에요.\n점검하기: ${checkUrl}`)}`,
    `URL:${checkUrl}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc("장보기 전 점검할 시간이에요")}`,
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

// 오늘(한국 날짜)부터 보아 가장 가까운 그 요일 날짜 (오늘 포함)
function nextDateInSeoul(weekday: number) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date()); // "2026-12-15"
  const today = new Date(`${parts}T00:00:00Z`);
  const add = (weekday - today.getUTCDay() + 7) % 7;
  today.setUTCDate(today.getUTCDate() + add);
  return today.toISOString().slice(0, 10).replace(/-/g, "");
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
