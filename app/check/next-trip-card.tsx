// 점검 화면(물건 고르기 전) 맨 위 '다음 장보기' 카드 (2026-12-21 사용자 결정, 시안 A)
// "점검이 홈 화면 치고 너무 간단하다"는 의견으로 넣었어요. 이미 DB에 있는 정보만 읽어요 (DB 변경 없음).
// - 다음 장보기: 장보기 설정(shopper_settings)의 요일·시간·첫 날짜로 계산
// - 지난번: 가장 최근에 끝낸 장보기(status = 'done')의 날짜와 산(체크한) 물건 수
// 경우별 모양:
//   ① 둘 다 없음(처음 온 사람) → 카드 없음. 처음 안내 카드가 대신해요
//   ② 날만 있음 → 다음 장보기만
//   ③ 지난번만 있음 → "장보는 날을 정하면…" + [정하기](장보기 설정으로)
//   ④ 둘 다 있음 → 다음 장보기 + 지난번 한 줄
// 날짜 줄은 누르는 곳이 아니에요 (2026-12-21 사용자 결정: 바꾸는 일은 드물고, 점검 중에 화면을 떠나지 않게).
import Link from "next/link";
import { monthDay, nextShopDate, timeLabel, WEEKDAYS } from "@/app/settings/schedule";

export type NextTrip = { weekday: number; time: string; startDate: string | null } | null;
export type LastTrip = { finishedAt: string; bought: number } | null;

export default function NextTripCard({ next, last, today }: { next: NextTrip; last: LastTrip; today: string }) {
  if (!next && !last) return null;

  let date = "";
  let until = "";
  if (next) {
    const ymd = nextShopDate(today, next.weekday, next.startDate);
    const days = Math.round((Date.parse(ymd) - Date.parse(today)) / 86400000);
    const { month, day } = monthDay(ymd);
    const time = timeLabel(next.time);
    date = days === 0 ? `오늘 ${time}` : `${month}월 ${day}일 ${WEEKDAYS[next.weekday]} ${time}`;
    until = days === 0 ? "오늘" : days === 1 ? "내일" : `${days}일 뒤`;
  }

  // 아래 할 일 문구와는 다른 덩어리라 가이드의 덩어리 사이 32px (부모 gap 20 + mb 12, 2026-12-21 사용자 요청)
  return (
    <section className="panel mb-3 gap-4" aria-label="다음 장보기">
      {next ? (
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-[0.8125rem] font-semibold text-ink-3">다음 장보기</p>
            <p className="text-xl font-bold tracking-[-0.02em]">{date}</p>
          </div>
          <span className="tag mt-0.5 shrink-0 bg-paper-2 font-semibold">{until}</span>
        </div>
      ) : (
        // ③ 날을 아직 안 정함: 알림을 받도록 장보기 설정으로 이끌어요 (점검을 잊지 않게 하는 게 가장 먼저 확인할 가정)
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-[0.8125rem] font-semibold text-ink-3">다음 장보기</p>
            <p className="text-base font-bold break-keep">장보는 날을 정하면 나가기 30분 전에 알려 드려요.</p>
          </div>
          <Link href="/settings" className="btn-secondary w-auto shrink-0 px-4">
            정하기
          </Link>
        </div>
      )}
      {last && (
        <p className="flex items-center gap-1.5 text-sm text-ink-2">
          <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          {lastSentence(last)}
        </p>
      )}
    </section>
  );
}

// "지난번 12월 19일엔 물건 7개를 샀어요." (산 물건이 없으면 "지난번 12월 19일에 장을 봤어요.")
function lastSentence(last: NonNullable<LastTrip>) {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(last.finishedAt),
  );
  const { month, day } = monthDay(ymd);
  return last.bought > 0 ? `지난번 ${month}월 ${day}일엔 물건 ${last.bought}개를 샀어요.` : `지난번 ${month}월 ${day}일에 장을 봤어요.`;
}
