// 점검 화면 제목 아래 '다음 장보기' 카드 (점검 전·후 같이 써요) (2026-12-21 사용자 결정, 시안 A)
// "점검이 홈 화면 치고 너무 간단하다"는 의견으로 넣었어요. 이미 DB에 있는 정보만 읽어요 (DB 변경 없음).
// - 다음 장보기: 장보기 설정(shopper_settings)의 요일·시간·첫 날짜로 계산
// - 지난번: 가장 최근에 끝낸 장보기(status = 'done')의 날짜와 산(체크한) 물건 수
// 경우별 모양:
//   ① 둘 다 없음(처음 온 사람) → 카드 없음
//   ② 날만 있음 → 다음 장보기만
//   ③ 지난번만 있음 → "아직 안 정했어요" + [정하기](장보기 설정으로)
//   ④ 둘 다 있음 → 다음 장보기 + 지난번 한 줄
// 날짜는 "2026.12.29(화) 오후 2:00" 형식 (2026-12-22 사용자 요청). 오늘이면 "오늘 오후 2:00".
// 점검을 마친 뒤(checked)에는 오늘이 장보는 날이어도 오늘은 '이번' 장보기라, 내일부터 찾아 그다음 날짜를 보여 줘요 (2026-12-22 사용자 결정).
// 날짜 줄은 누르는 곳이 아니에요 (2026-12-21 사용자 결정: 바꾸는 일은 드물고, 점검 중에 화면을 떠나지 않게).
import Link from "next/link";
import { addDaysYmd, dateLabel, nextShopDate, timeLabel, ymdInSeoul } from "@/app/settings/schedule";

export type NextTrip = { weekday: number; time: string; startDate: string | null } | null;
export type LastTrip = { finishedAt: string; bought: number } | null;

type Props = { next: NextTrip; last: LastTrip; today: string; checked?: boolean };

export default function NextTripCard({ next, last, today, checked = false }: Props) {
  if (!next && !last) return null;

  let date = "";
  let until = "";
  if (next) {
    const ymd = nextShopDate(checked ? addDaysYmd(today, 1) : today, next.weekday, next.startDate);
    const days = Math.round((Date.parse(ymd) - Date.parse(today)) / 86400000);
    const time = timeLabel(next.time);
    date = days === 0 ? `오늘 ${time}` : `${dateLabel(ymd)} ${time}`;
    until = days === 0 ? "오늘" : days === 1 ? "내일" : `${days}일 뒤`;
  }

  return (
    <section className="panel gap-4" aria-label="다음 장보기">
      {next ? (
        // 배지는 이름표 줄에 둬요. 날짜가 카드 너비를 다 써서 휴대폰에서도 한 줄에 들어가요 (2026-12-22)
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.8125rem] font-semibold text-ink-3">다음 장보기</p>
            <span className="tag -my-1 shrink-0 bg-paper-2 font-semibold">{until}</span>
          </div>
          <p className="text-xl font-bold tracking-[-0.02em]">{date}</p>
        </div>
      ) : (
        // ③ 날을 아직 안 정함: 알림을 받도록 장보기 설정으로 이끌어요 (점검을 잊지 않게 하는 게 가장 먼저 확인할 가정)
        // 다른 경우와 같은 모양: 이름표 13px → 20px 굵게 → 14px 한 줄 (2026-12-22 경우별 통일)
        <>
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-[0.8125rem] font-semibold text-ink-3">다음 장보기</p>
              <p className="text-xl font-bold tracking-[-0.02em]">아직 안 정했어요</p>
            </div>
            <Link href="/settings" className="btn-secondary w-auto shrink-0 px-4">
              정하기
            </Link>
          </div>
          <p className="text-sm break-keep text-ink-2">날을 정하면 나가기 30분 전에 알려 드려요.</p>
        </>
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

// "지난번 2026.12.19(토)에 물건 7개를 샀어요." (산 물건이 없으면 "지난번 2026.12.19(토)에 장을 봤어요.")
function lastSentence(last: NonNullable<LastTrip>) {
  const date = dateLabel(ymdInSeoul(new Date(last.finishedAt)));
  return last.bought > 0 ? `지난번 ${date}에 물건 ${last.bought}개를 샀어요.` : `지난번 ${date}에 장을 봤어요.`;
}
