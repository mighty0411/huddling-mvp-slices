"use client";
// S4. 장보기 날·점검 알림 시간 (2026-12-20 바꿈, docs/slices.md S4)
// - 처음 온 사람: ① 장보는 날 고르기 → ② 집에서 나가는 시간 → 저장 → ③ 캘린더에 추가
// - 이미 정한 사람: '장보는 날' 카드 + 바꾸기, 아래에 캘린더에 추가
// ① 1주일 줄은 언제나 일~토 순서. '다른 날짜'를 누르면 그 자리에서 한 달 달력으로 바뀌어요 (2026-12-20, 전: 바텀시트).
//    고른 날부터 매주 같은 요일에 알림이 와요 (D15 주 1번. 2026-12-21 잠깐 2주마다였다가 되돌림).
// ② 집에서 나가는 시간은 30분 단위. 나가기 30분 전에 점검 알림이 와요 (D14).
//    점검은 집에서 냉장고를 보며 하는 일이라, 마트 도착이 아니라 '집에서 나가는 때'를 기준으로 해요.
import { useActionState, useState } from "react";
import Link from "next/link";
import { saveSettings, type SaveState } from "./actions";
import TimeSelect from "./time-select";
import {
  ALERT_TIMES,
  alertTimeOf,
  calendarKey,
  WEEKDAYS,
  WEEKDAY_SHORT,
  addDaysYmd,
  monthDay,
  nextShopDate,
  REPEAT_LABEL,
  scheduleSentence,
  timeLabel,
  weekdayOf,
} from "./schedule";

type Saved = {
  weekday: number;
  time: string;
  startDate: string | null;
  // '캘린더에 추가'를 눌렀을 때의 요일·시각 (예: "5 12:00"). 비어 있으면 아직 안 넣음 (2026-12-20)
  calendarAddedFor?: string | null;
} | null;

export default function SettingsSection({ saved, today, itemCount }: { saved: Saved; today: string; itemCount: number }) {
  const [changing, setChanging] = useState(false);
  // '캘린더에 추가'를 누른 뒤 안내. 파일만 내려받아져서 화면이 그대로면 반응이 없어 보였어요 (2026-12-20).
  const [calendarHint, setCalendarHint] = useState<"" | "phone" | "pc">("");
  // 방금 누른 일정. 서버에도 적히지만 화면을 새로 불러오기 전까지 이걸로 보여요.
  const [addedKey, setAddedKey] = useState<string | null>(null);

  // ① 자주 사는 물건 카드 (맨 위). 2026-12-21부터 처음 화면도 카드 3개라 늘 번호를 붙여요.
  const numbered = true;
  const itemsCard = (
    <section className="panel flex-row justify-between">
      <div className="flex min-w-0 flex-col gap-3">
        <CardTitle n={numbered ? 1 : undefined}>자주 사는 물건</CardTitle>
        <div className={`flex flex-col gap-1.5 ${numbered ? CARD_INDENT : ""}`}>
          <p className="text-xl font-bold tracking-[-0.02em]">{itemCount}개</p>
          <p className="text-sm text-ink-2">점검 때 이 물건들을 훑어봐요.</p>
        </div>
      </div>
      <Link href="/items" aria-label="자주 사는 물건 바꾸기" className={EDIT_ICON_BUTTON}>
        <PencilIcon />
      </Link>
    </section>
  );

  if (!saved) {
    return (
      <>
        {/* 2026-12-21: 처음 화면도 저장한 뒤와 같은 흰 카드 3개 (전: 회색 바탕 위 ①②③ 단계). ② 카드는 펼친 모양으로 바로 고르고 저장해요. */}
        <div className="flex flex-col gap-3">
          {itemsCard}
          <section className="panel">
            <CardTitle n={2}>장보러 나가는 때</CardTitle>
            <ScheduleForm today={today} saved={null} inCard />
          </section>
          <section className="panel opacity-40" inert>
            <CardTitle n={3}>캘린더 알림</CardTitle>
            <p className={`text-sm text-ink-2 ${CARD_INDENT}`}>저장하면 나가기 30분 전 휴대폰 알림을 캘린더에 넣을 수 있어요.</p>
          </section>
        </div>
        <p className="text-sm text-ink-2">
          {/* '점검' 링크는 글자 모양 그대로, 위아래 누르는 자리만 44px로 키워요 (2026-12-21) */}
        정한 날이 아니어도 언제든{" "}
          <Link href="/check" className="-my-3 inline-block py-3 underline underline-offset-4">
            점검
          </Link>
          할 수 있어요.
        </p>
      </>
    );
  }

  const sentence = scheduleSentence(saved.weekday, saved.time);
  // 캘린더 상태: 아직 안 넣음 / 날을 바꿔서 다시 넣어야 함 / 넣음 (2026-12-20). 늘 보이던 '날을 바꿨다면…' 문구 대신 필요할 때만 알려요.
  const addedFor = addedKey ?? saved.calendarAddedFor ?? null;
  const calendarState = !addedFor ? "none" : addedFor === calendarKey(saved.weekday, saved.time) ? "added" : "changed";
  return (
    <>
      {/* 카드 3개는 한 흐름이라 가이드의 '요소 사이' 12px로 붙여요 (2026-12-20). 화면 틀의 20px보다 좁게 */}
      <div className="flex flex-col gap-3">
      {itemsCard}
      {changing ? (
        // 연필을 누르면 ② 카드가 그 자리에서 펼쳐져요 (2026-12-20). ①③ 카드는 그대로 보여요.
        <section className="panel ring-2 ring-ink">
          <CardTitle n={2}>장보러 나가는 때</CardTitle>
          <ScheduleForm
            today={today}
            saved={saved}
            inCard
            onSaved={() => setChanging(false)}
            onCancel={() => setChanging(false)}
          />
        </section>
      ) : (
      <section className="panel flex-row justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <CardTitle n={2}>장보러 나가는 때</CardTitle>
          <div className={`flex flex-col gap-1.5 ${CARD_INDENT}`}>
            <p className="text-xl font-bold tracking-[-0.02em]" data-testid="schedule">
              {sentence}
            </p>
            <p className="text-sm text-ink-2">{timeLabel(alertTimeOf(saved.time))}에 점검 알림</p>
          </div>
        </div>
        <button type="button" onClick={() => setChanging(true)} aria-label="장보러 나가는 때 바꾸기" className={EDIT_ICON_BUTTON}>
          <PencilIcon />
        </button>
      </section>
      )}

      {/* 위 두 카드와 같은 회색 카드 (2026-12-20). 이 화면의 주 버튼(시안)은 '캘린더에 추가' 하나예요. */}
      <section className={`panel transition-opacity ${changing ? "opacity-40" : ""}`} inert={changing}>
        <div className="flex justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-3">
            <CardTitle n={3}>캘린더 알림</CardTitle>
            <div className={`flex flex-col gap-1.5 ${CARD_INDENT}`}>
              <p className="text-xl font-bold tracking-[-0.02em]">{timeLabel(alertTimeOf(saved.time))}</p>
              <p className="text-sm text-ink-2">{REPEAT_LABEL} {WEEKDAYS[saved.weekday]} 휴대폰 알림</p>
            </div>
          </div>
          {/* 누르면 캘린더 파일(.ics)을 받아요. 휴대폰에서는 "캘린더에 추가" 창이 떠요. (2026-12-20 ①②와 같은 아이콘 버튼) */}
          <a
            href="/settings/calendar"
            aria-label="캘린더에 추가"
            // 넣어야 할 때(아직 안 넣음·날 바뀜)는 버튼을 시안으로 칠해 눈에 띄게 해요
            className={calendarState === "added" ? EDIT_ICON_BUTTON : CALENDAR_NEEDED_BUTTON}
            onClick={() => {
              setCalendarHint(window.matchMedia("(pointer: coarse)").matches ? "phone" : "pc");
              setAddedKey(calendarKey(saved.weekday, saved.time));
            }}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 10h18M12 13v5M9.5 15.5h5" />
            </svg>
          </a>
        </div>
        <div className={`flex flex-col gap-2 ${CARD_INDENT}`}>
          {calendarHint && (
            <p role="status" className="rounded-xl bg-paper-2 px-4 py-3 text-[0.9375rem]">
              {calendarHint === "phone"
                ? "캘린더 창이 뜨면 '추가'를 눌러 주세요. 창이 안 뜨면 내려받은 파일(jangbogi.ics)을 열어 주세요."
                : "캘린더 파일(jangbogi.ics)을 내려받았어요. 파일을 열면 캘린더에 들어가요."}
            </p>
          )}
          {!calendarHint && <CalendarStatus state={calendarState} />}
        </div>
      </section>
      </div>
      <p className="text-sm text-ink-2">
        정한 날이 아니어도 언제든{" "}
        <Link href="/check" className="-my-3 inline-block py-3 underline underline-offset-4">
          점검
        </Link>
        할 수 있어요.
      </p>
    </>
  );
}

function ScheduleForm({
  today,
  saved,
  onSaved,
  onCancel,
  inCard = false,
}: {
  today: string;
  saved: Saved;
  onSaved?: () => void;
  onCancel?: () => void;
  // inCard: 이미 정한 사람이 ② 카드 안에서 바꿀 때. 큰 단계 제목 대신 작은 이름표, 버튼은 오른쪽에 [취소][저장] (48px).
  inCard?: boolean;
}) {
  // 바꿀 때는 다음 장보는 날로 시작해요 (지났으면 1주씩 넘긴 날).
  const initialDate = saved ? nextShopDate(today, saved.weekday, saved.startDate) : null;
  const savedTime = saved?.time.slice(0, 5) ?? "";
  const [date, setDate] = useState<string | null>(initialDate);
  const [time, setTime] = useState(savedTime);
  // 한 달 달력을 1주일 줄 자리에 펼쳤는지. 날을 고르면 다시 접혀요.
  const [monthOpen, setMonthOpen] = useState(false);

  const [state, action, pending] = useActionState<SaveState, FormData>(async (prev, formData) => {
    const result = await saveSettings(prev, formData);
    if (result && "ok" in result) onSaved?.();
    return result;
  }, null);

  // 1주일 줄: 언제나 일요일~토요일. 고른 날이 있으면 그 날이 들어 있는 주, 없으면 이번 주.
  const base = date ?? today;
  const weekStart = addDaysYmd(base, -weekdayOf(base));
  const week = Array.from({ length: 7 }, (_, i) => addDaysYmd(weekStart, i));
  const ready = date !== null && time !== "";
  // 예전에 30분 단위가 아닌 시각(예: 10:15)을 저장했다면 그 시각도 고를 수 있게 남겨요.
  const times = savedTime && !ALERT_TIMES.includes(savedTime) ? [...ALERT_TIMES, savedTime].sort() : ALERT_TIMES;

  const label = (n: number, text: string) =>
    inCard ? (
      <p className="text-sm font-semibold text-ink-2">
        {text}
      </p>
    ) : (
      <StepTitle n={n}>{text}</StepTitle>
    );

  return (
    <form action={action} className={`flex flex-col ${inCard ? "gap-5" : "gap-6"}`}>
      <input type="hidden" name="start_date" value={date ?? ""} />

      {/* 카드 안에서는 고르는 대로 카드 값이 바로 바뀌어요 (접힌 카드와 같은 자리·모양). 따로 요약 상자는 없어요. */}
      {inCard && (
        <div className={`-mt-2 flex flex-col gap-1.5 ${CARD_INDENT}`} aria-live="polite">
          <p className="text-xl font-bold tracking-[-0.02em]">{ready ? scheduleSentence(weekdayOf(date), time) : "날과 시간을 골라 주세요"}</p>
          {ready && (
            <p className="text-sm text-ink-2">
              {monthDay(date).month}월 {monthDay(date).day}일부터 · {timeLabel(alertTimeOf(time))} 알림
            </p>
          )}
        </div>
      )}

      <section className={`flex flex-col ${inCard ? "gap-2" : "gap-3"}`}>
        <div className="flex items-center justify-between">
          {label(1, inCard ? "날짜" : "장보는 날 고르기")}
          {/* 가끔 쓰는 버튼이라 제목 옆에 작게 둬요 */}
          <button
            type="button"
            aria-expanded={monthOpen}
            aria-controls="day-picker"
            onClick={() => setMonthOpen((o) => !o)}
            className={`inline-flex min-h-11 items-center gap-1 text-sm font-semibold transition-colors ${
              monthOpen ? "" : "-mr-2 rounded-lg px-2 text-ink-2 hover:bg-paper-2 hover:text-ink"
            }`}
          >
            {monthOpen ? (
              // 달력의 ‹ › 화살표와 헷갈리지 않게, 닫기는 테두리 있는 알약 모양 + ✕ (2026-12-20)
              <span className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-paper pr-3 pl-2.5 text-ink hover:bg-paper-2">
                <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
                달력 닫기
              </span>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
                  <path d="M3.5 10h17M8 3v4M16 3v4" />
                </svg>
                다른 날짜
              </>
            )}
          </button>
        </div>
        {/* 1주일 줄과 한 달 달력은 같은 자리에서 바꿔 끼워요. 달력에서 날을 고르면 그 주의 1주일 줄로 돌아와요. */}
        <div id="day-picker">
          {monthOpen ? (
            <MonthCalendar
              selected={date}
              today={today}
              onPick={(d) => {
                setDate(d);
                setMonthOpen(false);
              }}
            />
          ) : (
            <div className="grid grid-cols-7 gap-1.5">
              {week.map((d) => (
                <DayCell key={d} ymd={d} big on={d === date} today={d === today} past={d < today} onPick={setDate} />
              ))}
            </div>
          )}
        </div>
        {!inCard && <p className="text-sm text-ink-3">고른 날부터 매주 반복해요.</p>}
      </section>

      <section className={`flex flex-col ${inCard ? "gap-2" : "gap-3"}`}>
        {label(2, inCard ? "나가는 시간" : "집에서 나가는 시간")}
        {/* 기본 셀렉트 대신 직접 만든 목록 (펼친 모양을 앱에 맞추려고, 2026-12-20) */}
        <TimeSelect name="shop_time" value={time} options={times} onChange={setTime} label="집에서 나가는 시간" />
        {!inCard && <p className="text-sm text-ink-3">나가기 30분 전에 점검을 알려 드려요.</p>}
      </section>

      {/* 고르는 동안 문장이 바로 바뀌어요 (처음 화면만) */}
      {!inCard && (
      <p className="rounded-xl bg-paper px-4 py-3 text-[0.9375rem]" aria-live="polite">
        {ready ? (
          <>
            <b className="font-bold">{scheduleSentence(weekdayOf(date), time)}</b>에 나가요.{" "}
            <span className="text-ink-2">
              {timeLabel(alertTimeOf(time))}에 점검을 알려 드려요. 첫 알림은 {monthDay(date).month}월 {monthDay(date).day}일이에요.
            </span>
          </>
        ) : (
          <span className="text-ink-3">날과 시간을 고르면 여기에 보여요.</span>
        )}
      </p>
      )}

      {state && "error" in state && <p className="msg-error">{state.error}</p>}
      {inCard ? (
        // 카드 안 버튼이라 화면 큰 버튼(56px) 대신 가이드의 보조 버튼 높이 48px, 글자 너비만큼, 오른쪽 정렬 (2026-12-20)
        <div className="flex justify-end gap-2">
          {/* 처음 화면에는 되돌릴 값이 없어서 '취소'가 없어요 */}
          {onCancel && (
            <button type="button" onClick={onCancel} disabled={pending} className="btn-secondary w-auto px-5">
              취소
            </button>
          )}
          <button type="submit" disabled={!ready || pending} className="btn-primary min-h-12 w-auto px-5 text-base">
            {pending ? "저장하는 중…" : "저장"}
          </button>
        </div>
      ) : (
        <button type="submit" disabled={!ready || pending} className="btn-primary">
          {pending ? "저장하는 중…" : "저장"}
        </button>
      )}

    </form>
  );
}

// ③ 캘린더 알림 카드의 상태 한 줄 (2026-12-20)
function CalendarStatus({ state }: { state: "none" | "added" | "changed" }) {
  if (state === "added") {
    return (
      <p className="flex items-center gap-1.5 text-sm text-ink-2" data-testid="calendar-status">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
        캘린더에 추가했어요
      </p>
    );
  }
  return (
    <p className="text-sm font-semibold text-ink" data-testid="calendar-status">
      {state === "none"
        ? "아직 캘린더에 넣지 않았어요. 오른쪽 버튼을 눌러 넣어 주세요."
        : "날을 바꿨어요. 다시 추가하고, 캘린더에 남은 예전 일정은 지워 주세요."}
    </p>
  );
}

// 장보기 설정 카드 제목: 번호 + 이름 (2026-12-20). 1 물건 → 2 나가는 때 → 3 알림 순서로 읽혀요.
// 아직 날을 안 정한 처음 화면은 아래 ①②③ 단계와 번호가 겹치지 않게 번호 없이 써요 (n 생략).
export function CardTitle({ n, children }: { n?: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-base font-semibold text-ink-2">
      {n && (
        <span aria-hidden className="grid size-6 place-content-center rounded-full bg-brand text-[0.8125rem] font-bold text-white">
          {n}
        </span>
      )}
      {children}
    </h2>
  );
}

// 카드 제목 아래 내용은 번호 동그라미(24px, 2026-12-21 주색으로 키움) + 간격(8px) = 32px 들여서 제목 글자와 같은 줄에서 시작해요 (2026-12-20).
const CARD_INDENT = "pl-8";

// 카드 오른쪽 '바꾸기' 아이콘 버튼 (2026-12-20: 큰 버튼이 카드를 너무 크게 만들어서). 48px = 가이드의 보조 버튼 높이.
export const EDIT_ICON_BUTTON =
  "grid size-12 shrink-0 place-items-center self-center rounded-xl border border-line bg-paper text-ink transition-colors hover:bg-paper-2";

// 캘린더에 넣어야 할 때의 같은 크기 버튼: 시안 바탕 (시안은 바탕에만, 글자·아이콘은 ink)
const CALENDAR_NEEDED_BUTTON =
  "grid size-12 shrink-0 place-items-center self-center rounded-xl border border-brand bg-brand text-paper transition-colors hover:border-brand-hover hover:bg-brand-hover";

export function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3z" />
      <path d="M13.5 6.5l3 3" />
    </svg>
  );
}

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-[1.0625rem] font-bold">
      {/* 2026-12-21: 카드 번호와 같은 24px 주색 원 + 흰 숫자 (전: 검은 테두리 원) */}
      <span aria-hidden className="grid size-6 place-content-center rounded-full bg-brand text-[0.8125rem] font-bold text-white">
        {n}
      </span>
      {children}
    </h2>
  );
}

function DayCell({
  ymd,
  on,
  today,
  past = false,
  onPick,
  big = false,
}: {
  ymd: string;
  on: boolean;
  today: boolean;
  past?: boolean;
  onPick: (d: string) => void;
  big?: boolean;
}) {
  const wd = weekdayOf(ymd);
  const { month, day } = monthDay(ymd);
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={past}
      aria-label={`${month}월 ${day}일 ${WEEKDAYS[wd]}${today ? " (오늘)" : ""}`}
      onClick={() => onPick(ymd)}
      // 2026-12-21 무드보드(심플 달력): 칸 테두리 없음. 고른 날은 숫자 둘레 주색 동그라미, 오늘은 주색 글자.
      className={`group flex flex-col items-center justify-center ${big ? "min-h-16 gap-0.5" : "min-h-11"} disabled:cursor-not-allowed disabled:text-ink-3/50`}
    >
      {big && <span className={`text-xs ${on ? "font-semibold text-ink" : today ? "font-semibold text-brand" : "text-ink-3"}`}>{today ? "오늘" : WEEKDAY_SHORT[wd]}</span>}
      <span
        className={`grid ${big ? "size-10 text-lg" : "size-9 text-[0.9375rem]"} place-content-center rounded-full font-semibold transition-colors ${
          on ? "bg-brand text-paper" : today ? "text-brand group-enabled:group-hover:bg-paper-2" : "group-enabled:group-hover:bg-paper-2"
        }`}
      >
        {day}
      </span>
    </button>
  );
}

// 한 달 달력 (일요일 시작, 위 1주일 줄과 같은 순서)
function MonthCalendar({ selected, today, onPick }: { selected: string | null; today: string; onPick: (d: string) => void }) {
  const firstOf = (ymd: string) => `${ymd.slice(0, 8)}01`;
  const [view, setView] = useState(() => firstOf(selected ?? today)); // 보고 있는 달의 1일
  const thisMonth = firstOf(today);
  const moveMonth = (n: number) => {
    const [y, m] = view.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + n, 1));
    setView(dt.toISOString().slice(0, 10));
  };
  const start = addDaysYmd(view, -weekdayOf(view));
  const cells = Array.from({ length: 42 }, (_, i) => addDaysYmd(start, i));
  const inView = (d: string) => d.slice(0, 7) === view.slice(0, 7);
  const rows = inView(cells[35]) ? 6 : 5;
  const { month } = monthDay(view);
  const arrow =
    "grid size-11 place-content-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 disabled:text-ink-3/40 disabled:hover:bg-transparent";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="이전 달" disabled={view <= thisMonth} onClick={() => moveMonth(-1)} className={arrow}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <p className="font-bold" aria-live="polite">
          {view.slice(0, 4)}년 {month}월
        </p>
        <button type="button" aria-label="다음 달" onClick={() => moveMonth(1)} className={arrow}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-ink-3">
        {WEEKDAY_SHORT.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.slice(0, rows * 7).map((d) =>
          inView(d) ? (
            <DayCell key={d} ymd={d} on={d === selected} today={d === today} past={d < today} onPick={onPick} />
          ) : (
            <span key={d} aria-hidden />
          ),
        )}
      </div>
    </div>
  );
}
