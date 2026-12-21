// 처음 들어오는 사람을 위한 랜딩 (2026-12-22, docs/design.md '랜딩', docs/slices.md S1)
// - 로그인 없이 보여요. 계정은 [시작하기]를 눌러야 만들어져요(/start). 개인정보는 받지 않아요.
// - 구성: 첫 화면(이름 · 누구를 위한 것 · 무슨 서비스 · 시작하기) → 핵심 기능 3개(slices 핵심 흐름 순서) → 맨 아래 시작하기.
// - 핵심 기능마다 아이폰 목업: 누르기 → 화면 바뀜 → 결과를 5초 한 바퀴로 반복 (app/landing-demo.tsx).
// - 제목(h1)은 첫 화면에 하나만. 목업은 그림이라 화면 읽기에서 빠져요.
import Link from "next/link";
import type { ReactNode } from "react";
import ItemArt from "./item-art";
import PhoneDemo from "./landing-demo";

const FEATURES = [
  {
    who: "장보는 사람",
    family: false,
    title: "떨어진 물건만 눌러서 골라요",
    desc: ["자주 사는 물건 20개가 미리 들어 있어요.", "훑어보고 다 떨어진 것만 누르면 끝이에요."],
    demo: <CheckDemo />,
    tinted: false,
  },
  {
    who: "가족",
    family: true,
    title: "가족은 링크를 열고 적기만 해요",
    desc: ["카톡으로 받은 링크에 필요한 걸 적어요.", "앱 설치도, 가입도 필요 없어요."],
    demo: <FamilyDemo />,
    tinted: false,
  },
  {
    who: "장보는 사람",
    family: false,
    title: "마트에서는 한 목록만 보고 담아요",
    desc: ["내가 고른 것과 가족이 적은 것이 한 목록에 모여요.", "담을 때마다 체크하면 남은 것만 보여요."],
    demo: <ListDemo />,
    tinted: true,
  },
];

export default function Landing() {
  return (
    <main data-landing className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 pt-10 pb-16">
      {/* 첫 화면 */}
      <section className="flex max-w-md flex-col gap-5">
        <div className="flex flex-col gap-3">
          {/* 2026-12-22 사용자 결정(시안 A): 이름만으로는 무슨 서비스인지 몰라서 제목은 하는 일, 이름은 위 작은 줄로 */}
          <p className="text-[0.8125rem] font-semibold text-ink-3">챙겨와 · 집에서 장을 도맡아 보는 사람을 위해</p>
          <h1 className="page-title">장보기 직전 1분, 빠뜨린 물건 없이 챙겨요</h1>
          <p className="text-base text-ink-2">떨어진 물건을 고르고, 가족에게 물어서 한 목록으로 장을 봐요.</p>
        </div>
        <Start />
      </section>

      {/* 핵심 기능 3개: PC는 글 왼쪽 · 목업 오른쪽, 휴대폰은 위아래 */}
      <section aria-label="핵심 기능" className="flex flex-col gap-8">
        {FEATURES.map((f) => (
          <article key={f.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-8">
            <div className="flex flex-col gap-3">
              <span className={`tag self-start ${f.family ? "tag-family" : "tag-me"}`}>{f.who}</span>
              <h2 className="text-xl font-bold tracking-[-0.02em]">{f.title}</h2>
              <p className="text-base text-ink-2">
                {f.desc[0]}
                <br />
                {f.desc[1]}
              </p>
            </div>
            <PhoneDemo tinted={f.tinted}>{f.demo}</PhoneDemo>
          </article>
        ))}
      </section>

      {/* 맨 아래: 시작하기 한 번 더 */}
      <section className="flex max-w-md flex-col gap-5">
        <h2 className="text-xl font-bold tracking-[-0.02em]">다음 장보기 전에 1분만 써 보세요</h2>
        <Start />
      </section>
    </main>
  );
}

function Start() {
  return (
    <div className="flex flex-col gap-2">
      <Link href="/start" className="btn-primary">
        시작하기
      </Link>
      <p className="text-center text-sm text-ink-3">가입 없이, 이 휴대폰에서 바로 시작해요.</p>
    </div>
  );
}

/* ───────── 목업 안의 화면 (실제 화면과 같은 클래스·크기, 375px 기준) ───────── */

function Header({ children }: { children: ReactNode }) {
  return <div className="flex h-14 items-center border-b border-line px-5 text-[1.0625rem] font-bold">{children}</div>;
}

// 손가락 누름 표시 (위치는 화면 375px 기준, 상태 표시줄 아래부터. 2026-12-22 실제 칸 가운데를 재서 맞춤)
function Tap({ className, x, y }: { className: string; x: number; y: number }) {
  return (
    <span
      className={`${className} absolute z-10 size-11 rounded-full bg-ink/25`}
      style={{ left: x - 22, top: y - 22 }}
    />
  );
}

function Check({ className = "" }: { className?: string }) {
  return (
    <span className={`${className} absolute inset-0 grid place-content-center rounded-full bg-brand`}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8.5l3.2 3.2L13 4.8" />
      </svg>
    </span>
  );
}

// 겹쳐 놓고 하나씩 보이게 (숫자·글자 바뀜)
function Swap({ items }: { items: [string, ReactNode][] }) {
  return (
    <span className="grid">
      {items.map(([cls, node], i) => (
        <span key={i} className={`${cls} col-start-1 row-start-1`}>
          {node}
        </span>
      ))}
    </span>
  );
}

// 1. 점검: 계란 → 대파 고르기 → 점검 완료 → 장보기 목록
function CheckDemo() {
  const items = ["우유", "계란", "두부", "요구르트", "양파", "대파"];
  const picks: Record<string, string> = { 계란: "lp-on1", 대파: "lp-on2" };
  return (
    <div className="relative">
      <Header>점검</Header>
      <div className="flex flex-col gap-5 px-5 pt-6">
        <div className="flex flex-col gap-1">
          <p className="page-hint">장보기 전에 떨어진 물건을 골라요.</p>
          <p className="text-sm text-ink-2 underline underline-offset-4">자주 사는 물건 더하기·빼기</p>
        </div>
        <div className="flex flex-col gap-4">
          <ul className="grid grid-cols-2 gap-2">
            {items.map((name) => (
              <li key={name} className="relative flex min-h-14 items-center gap-2 rounded-xl border border-line bg-paper px-3 font-medium">
                {picks[name] && <span className={`${picks[name]} absolute -inset-px rounded-xl border-2 border-brand`} />}
                <span className="relative size-7 shrink-0 rounded-full border-2 border-line bg-paper">
                  {picks[name] && <Check className={`${picks[name]} -inset-0.5`} />}
                </span>
                <ItemArt name={name} />
                <span>{name}</span>
              </li>
            ))}
          </ul>
          <span className="lp-press3 btn-primary">
            {/* 버튼 안 간격(gap) 때문에 글자가 벌어지지 않게 한 덩어리로 */}
            <span className="flex">
              점검 완료 (<Swap items={[["lp-off1", "0"], ["lp-mid12", "1"], ["lp-on2", "2"]]} />개 고름)
            </span>
          </span>
        </div>
      </div>
      <Tap className="lp-tap1" x={273} y={185} />
      <Tap className="lp-tap2" x={273} y={313} />
      <Tap className="lp-tap3" x={188} y={385} />

      {/* 점검 완료 뒤: 장보기 목록 (회색 바탕 화면) */}
      <div className="lp-later3 absolute inset-0 h-[812px] bg-paper-2">
        <Header>장보기 목록</Header>
        <div className="flex flex-col gap-5 px-5 pt-6">
          <p className="page-hint">더 고르고, 담을 때마다 체크해요.</p>
          <ol className="rows rows-plain">
            {["계란", "대파"].map((name) => (
              <li key={name} className="row">
                <span className="size-7 shrink-0 rounded-full border-2 border-line bg-paper" />
                <ItemArt name={name} />
                <span className="flex-1 font-medium">{name}</span>
                <span className="tag tag-me">나</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

// 2. 가족 화면: 칸 누르기 → '참기름' 적기 → 더하기 → '넣었어요' 토스트
function FamilyDemo() {
  return (
    <div className="relative h-[540px]">
      <div className="flex h-14 items-center gap-2 border-b border-line px-5">
        <span className="size-3 rounded-full bg-brand" />
        <span className="text-[0.9375rem] font-bold tracking-[-0.02em]">챙겨와</span>
        <span className="text-[0.8125rem] text-ink-2">장보기 직전 1분 점검</span>
      </div>
      <div className="flex flex-col gap-5 px-5 pt-6">
        <div className="flex flex-col gap-2">
          <p className="page-title">뭐 사 올까요?</p>
          <p className="lead">필요한 물건 이름을 적어 주세요.</p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="relative flex h-[3.25rem] items-center rounded-xl border border-line bg-paper px-4">
            <span className="lp-mid12 absolute -inset-px rounded-xl border-2 border-ink" />
            <span className="lp-gap12 text-ink-3">참기름</span>
            <span className="lp-type1 absolute left-4">참기름</span>
          </div>
          <span className="lp-press2 btn-primary">더하기</span>
        </div>
        <div className="lp-on2 flex flex-col gap-2">
          <p className="row-head">
            <span>방금 넣은 물건</span>
            <span>1개</span>
          </p>
          <ul className="rows">
            <li className="row">
              <span className="flex-1">참기름</span>
              <span className="tag tag-family">가족</span>
            </li>
          </ul>
        </div>
      </div>
      <p className="lp-on2 absolute inset-x-4 top-[404px] rounded-xl bg-ink/90 px-4 py-3 text-[0.9375rem] text-paper">
        넣었어요
      </p>
      <Tap className="lp-tap1" x={188} y={191} />
      <Tap className="lp-tap2" x={188} y={257} />
    </div>
  );
}

// 3. 장보기 목록: 계란 → 참기름 → 대파 체크 → '다 담았어요'
function ListDemo() {
  // on = 체크가 나타나는 단계, off = 보통 글자가 사라지는 단계
  const rows: { name: string; family: boolean; on: string; off: string }[] = [
    { name: "계란", family: false, on: "lp-on1", off: "lp-off1" },
    { name: "대파", family: false, on: "lp-on3", off: "lp-off3" },
    { name: "참기름", family: true, on: "lp-on2", off: "lp-off2" },
  ];
  return (
    <div className="relative h-[760px] bg-paper-2">
      <Header>장보기 목록</Header>
      <div className="flex flex-col gap-5 px-5 pt-6">
        <p className="page-hint">더 고르고, 담을 때마다 체크해요.</p>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper p-4">
          <span className="flex flex-col gap-0.5">
            <span className="font-semibold">가족에게 물어봤어요</span>
            <span className="text-sm text-ink-2">누르면 링크를 다시 복사해요</span>
          </span>
          <span className="grid size-12 place-content-center rounded-full border border-dashed border-[#A1A6B3] bg-paper-2 text-2xl text-ink-3">
            +
          </span>
        </div>
        <ol className="rows rows-plain">
          {rows.map((r) => (
            <li key={r.name} className="row">
              <span className="relative size-7 shrink-0 rounded-full border-2 border-line bg-paper">
                <Check className={`${r.on} -inset-0.5`} />
              </span>
              <ItemArt name={r.name} />
              <span className="grid flex-1">
                <span className={`${r.off} col-start-1 row-start-1 font-medium`}>{r.name}</span>
                <span className={`${r.on} col-start-1 row-start-1 text-ink-3 line-through decoration-ink-3`}>{r.name}</span>
              </span>
              <span className={`tag ${r.family ? "tag-family" : "tag-me"}`}>{r.family ? "가족" : "나"}</span>
            </li>
          ))}
        </ol>
        {/* 실제로는 하단 탭 위에 붙은 줄이에요 (design.md 패턴 14). 목업은 아래를 잘라서 목록 바로 아래에 둬요 */}
        <div className="flex items-center gap-3 rounded-2xl bg-paper p-4">
          <div className="flex flex-1 flex-col gap-2">
            <span className="text-sm font-bold">
              <Swap
                items={[
                  ["lp-off1", "0 / 3 담음"],
                  ["lp-mid12", "1 / 3 담음"],
                  ["lp-mid23", "2 / 3 담음"],
                  ["lp-on3", "다 담았어요"],
                ]}
              />
            </span>
            <span className="h-1.5 overflow-hidden rounded-full bg-paper-2">
              <span className="lp-bar block h-full rounded-full bg-ink" />
            </span>
          </div>
          <span className="btn-primary min-h-12 w-auto px-4 text-base">장보기 완료</span>
        </div>
      </div>
      <Tap className="lp-tap1" x={50} y={267} />
      <Tap className="lp-tap2" x={50} y={371} />
      <Tap className="lp-tap3" x={50} y={319} />
    </div>
  );
}
