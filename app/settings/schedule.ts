// S4. 장보기 날·점검 알림 시간을 글로 바꾸는 작은 도구 (화면, 저장, 캘린더 파일이 같이 써요)
// 날짜는 시간대 때문에 헷갈리지 않게 늘 "2026-12-26" 같은 글자로 주고받아요.

// 0 = 일요일 … 6 = 토요일 (자바스크립트 getDay()와 같은 순서)
export const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
export const WEEKDAY_SHORT = ["일", "월", "화", "수", "목", "금", "토"];

// 집에서 나가는 시간: 06:00 ~ 23:30, 30분 단위 (2026-12-20). 알림은 이 시간 30분 전이에요.
export const ALERT_TIMES = Array.from({ length: 36 }, (_, i) => {
  const mins = 6 * 60 + i * 30;
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${mins % 60 === 0 ? "00" : "30"}`;
});

// 앱의 날짜·시간 글자는 모두 "2026.12.26(토) 오후 2:00" 형식 (2026-12-22 사용자 요청). 아래 두 함수로만 만들어요.
// "14:00" 또는 "14:00:00" → "오후 2:00", "12:30" → "오후 12:30" (낮 12시도 오후)
// 오전·오후와 숫자 사이는 줄이 바뀌지 않는 빈칸이라, 자리가 좁아도 시간이 갈라지지 않아요.
export function timeLabel(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h < 12 ? "오전" : "오후"}\u00a0${h % 12 || 12}:${String(m).padStart(2, "0")}`;
}

// "2026-12-26" → "2026.12.26(토)"
export function dateLabel(ymd: string): string {
  return `${ymd.replaceAll("-", ".")}(${WEEKDAY_SHORT[weekdayOf(ymd)]})`;
}

// 점검 알림은 나가는 시간 몇 분 전 (D14)
export const ALERT_BEFORE_MIN = 30;

// "14:00" → "13:30" (나가는 시간 → 점검 알림 시간)
export function alertTimeOf(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const mins = (h * 60 + m - ALERT_BEFORE_MIN + 24 * 60) % (24 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

// 장보기는 매주 반복해요 (2026-12-21 사용자 결정: 2주는 알림이 너무 멀어서 다시 매주로. 잠깐 2주마다였어요)
export const REPEAT_WEEKS = 1;
export const REPEAT_LABEL = "매주";

// "매주 토요일 오후 2:00"
export function scheduleSentence(weekday: number, time: string): string {
  return `${REPEAT_LABEL} ${WEEKDAYS[weekday]} ${timeLabel(time)}`;
}

// --- 날짜 도구 ("YYYY-MM-DD") ---

// 오늘 한국 날짜 (서버가 어느 나라에 있어도 같아요)
export function todayInSeoul(): string {
  return ymdInSeoul(new Date());
}

// 어떤 때든 한국 날짜 "2026-12-26"으로
export function ymdInSeoul(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

export function isYmd(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

// 글자 날짜 → 계산용 날짜 (시간대 영향 없게 UTC 자정으로)
function toUtc(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function weekdayOf(ymd: string): number {
  return toUtc(ymd).getUTCDay();
}

export function addDaysYmd(ymd: string, n: number): string {
  const dt = toUtc(ymd);
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}

// from 날짜부터 보아 가장 가까운 그 요일 날짜 (from 포함)
export function nextWeekdayFrom(from: string, weekday: number): string {
  return addDaysYmd(from, (weekday - weekdayOf(from) + 7) % 7);
}

// 다음 장보는 날: 고른 첫 날이 아직 안 지났으면 그 날, 지났으면 그 날부터 1주씩 더한 날 중 가장 가까운 날.
// 예전 설정이라 첫 날이 없으면 가장 가까운 그 요일.
export function nextShopDate(today: string, weekday: number, startDate: string | null): string {
  if (!startDate) return nextWeekdayFrom(today, weekday);
  if (startDate >= today) return startDate;
  const days = Math.round((toUtc(today).getTime() - toUtc(startDate).getTime()) / 86400000);
  const step = REPEAT_WEEKS * 7;
  return addDaysYmd(startDate, Math.ceil(days / step) * step);
}

// "2026-12-26" → { month: 12, day: 26 }
export function monthDay(ymd: string) {
  const [, m, d] = ymd.split("-").map(Number);
  return { month: m, day: d };
}

// 캘린더에 넣은 일정 표시 (예: "5 12:00"). 지금 설정과 같으면 캘린더에 이미 넣은 거예요 (2026-12-20).
// 2026-12-21 잠깐 2주 반복일 때는 앞에 "2w"를 붙였어요. 매주로 돌아오며 붙이지 않아요:
// 그때 2주 일정을 넣은 사람에게는 '다시 넣기'가 보이고, 그 전에 매주 일정을 넣은 사람은 그대로 '추가했어요'예요.
export function calendarKey(weekday: number, time: string): string {
  return `${weekday} ${time.slice(0, 5)}`;
}
