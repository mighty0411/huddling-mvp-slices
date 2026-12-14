// S4. 요일·시간을 글로 바꾸는 작은 도구 (화면과 캘린더 파일이 같이 써요)

// 0 = 일요일 … 6 = 토요일 (자바스크립트 getDay()와 같은 순서)
export const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

// 화면에는 월요일부터 보여 줘요 (slices.md: 월~일)
export const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

// "10:00:00" 또는 "10:00" → "오전 10시", "14:30" → "오후 2시 30분"
export function timeLabel(shopTime: string): string {
  const [h, m] = shopTime.split(":").map(Number);
  const ampm = h < 12 ? "오전" : "오후";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${ampm} ${hour12}시${m ? ` ${m}분` : ""}`;
}

// "토요일 오전 10시에 장을 봐요"
export function scheduleSentence(weekday: number, shopTime: string): string {
  return `${WEEKDAYS[weekday]} ${timeLabel(shopTime)}에 장을 봐요`;
}
