// 처음 들어오는 사람을 위한 랜딩 (2026-12-22, docs/design.md '랜딩', docs/slices.md S1)
// - 로그인 없이 보여요. 계정은 [시작하기]를 눌러야 만들어져요(/start). 개인정보는 받지 않아요.
// - 구성: 첫 화면(이름 · 누구를 위한 것 · 무슨 서비스 · 시작하기) → 핵심 기능 3개(slices 핵심 흐름 순서) → 맨 아래 시작하기.
// - 핵심 기능마다 아이폰 목업: 누르기 → 화면 바뀜 → 결과를 5초 한 바퀴로 반복 (app/landing-demo.tsx).
// - 제목(h1)은 첫 화면에 하나만. 목업은 그림이라 화면 읽기에서 빠져요.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ItemArt from "./item-art";
import SettingsIcon from "./settings-icon";
import PhoneDemo from "./landing-demo";

const FEATURES = [
  {
    who: "장보는 사람",
    family: false,
    title: "떨어진 물건만 눌러서 골라요",
    desc: ["자주 사는 물건 20개가 미리 들어 있어요.", "훑어보고 다 떨어진 것만 누르면 끝이에요."],
    demo: <CheckDemo />,
    tinted: true,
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
    <main data-landing className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-[3.75rem] px-5 pt-10 pb-16">
      {/* 첫 화면 */}
      {/* 2026-12-22 사용자 요청: 왼쪽 정렬, 제목 위에 '챙겨와' 로고(제목보다 조금 크게: 휴대폰 36px, PC 56px), 제목 40px 아주 굵게(휴대폰 폭은 28px).
          제목은 하는 일(시안 A). 로고가 이름을 보여 줘서 작은 줄에서는 이름을 뺐어요 */}
      {/* 2026-12-22 사용자 요청: 위아래 여백 넉넉하게, PC는 오른쪽에 캐릭터 자리(휴대폰은 글 아래) */}
      {/* 바탕: 연한 주색을 화면 끝까지 깔아요(그림자+잘라내기 방법이라 가로 스크롤이 생기지 않아요). 위는 헤더에 붙여요 */}
      <section className="-mt-10 grid items-center gap-6 bg-brand-soft py-8 shadow-[0_0_0_100vmax_var(--color-brand-soft)] [clip-path:inset(0_-100vmax)] md:grid-cols-2 md:gap-8 md:py-[3.75rem]">
        {/* 설명 문장과 [시작하기] 사이 32px (2026-12-22 사용자 요청, 전 20px) */}
        <div className="flex flex-col items-start gap-8">
        <div className="flex flex-col gap-3">
          {/* 로고·캐릭터는 원본 파일 그대로 써요(unoptimized: 줄이거나 압축하지 않음). 2026-12-22 사용자 요청 "크게 늘리지 말고 PC도 그대로".
              전에는 자동으로 128px 폭으로 줄인 파일을 PC에서 163px로 늘려 보여 줘서 흐릿했어요. */}
          <Image src="/logo.png" alt="챙겨와" width={349} height={120} priority unoptimized className="mb-2 h-9 w-auto self-start md:h-14" />
          <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-[-0.03em] text-balance md:text-[2.5rem]">
            장보기 직전 1분, 빠뜨린 물건 없이 챙겨요
          </h1>
          {/* 2026-12-22 사용자 요청: 제목 위 작은 글('누구를 위한 것')을 없애고 이 설명과 한 문장으로 합쳤어요 (글이 여러 단이라 복잡해 보여서) */}
          <p className="text-base break-keep text-balance text-ink-2">
            집에서 장을 도맡아 보는 사람을 위해 <span className="whitespace-nowrap">떨어진 물건과</span> 가족 부탁을 한 목록에 모아 줘요.
          </p>
        </div>
        <Start />
        </div>
        {/* 캐릭터 (2026-12-22 사용자 제공 그림). 바탕은 섹션 전체의 연한 주색. 꾸밈 그림이라 화면 읽기에서 빼요 */}
        <div aria-hidden className="flex aspect-[16/9] w-full items-center justify-center md:aspect-[5/4]">
          <Image
            src="/hero-character.webp"
            alt=""
            width={618}
            height={749}
            priority
            unoptimized
            className="h-full w-auto object-contain md:h-[90%]"
          />
        </div>
      </section>

      {/* 핵심 기능 3개: PC는 글 왼쪽 · 목업 오른쪽, 휴대폰은 위아래 */}
      {/* 섹션 사이·기능 소개끼리 60px (2026-12-22 사용자 요청, 전 32px) */}
      <section aria-label="핵심 기능" className="flex flex-col gap-[3.75rem]">
        {FEATURES.map((f) => (
          <article key={f.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-8">
            <div className="flex flex-col gap-3">
              {/* 2026-12-22 사용자 요청: 배지 글자 14px(앱 안 배지 12px보다 크게), 제목 24px */}
              <span className={`tag self-start text-sm ${f.family ? "tag-family" : "tag-me"}`}>{f.who}</span>
              <h2 className="page-title">{f.title}</h2>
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
      {/* 2026-12-22 사용자 요청: 위에 회색 선으로 구분, 전체 가운데 정렬, 제목 PC 28px(휴대폰 폭에서는 24px), 보조 문구 16px로 버튼 위 */}
      <section className="flex flex-col items-center border-t border-line pt-10 text-center">
        <div className="flex w-full flex-col gap-5 md:max-w-md">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl leading-tight font-bold tracking-[-0.03em] text-balance md:text-[1.75rem]">
              다음 장보기 전에 1분만 써 보세요
            </h2>
            <p className="text-base text-ink-2">가입 없이, 이 휴대폰에서 바로 시작해요.</p>
          </div>
          {/* [시작하기] 휴대폰 폭(768px 미만)은 꽉 채우고, PC는 348px(전 448px에서 100px 줄임, 2026-12-22 사용자 요청). 첫 화면 버튼과 같아요 */}
          <Link href="/start" className="btn-primary self-center md:max-w-[21.75rem]">
            시작하기
          </Link>
        </div>
      </section>
    </main>
  );
}

function Start() {
  return (
    <div className="flex w-full flex-col gap-4 md:max-w-md">
      {/* [시작하기] 휴대폰 폭(768px 미만)은 꽉 채우고, PC는 348px(전 448px에서 100px 줄임, 2026-12-22 사용자 요청). 맨 아래 버튼과 같아요 */}
      <Link href="/start" className="btn-primary md:max-w-[21.75rem]">
        시작하기
      </Link>
      {/* 2026-12-22 사용자 요청: 버튼과 16px 띄우고 왼쪽 정렬(첫 화면 글과 같은 줄) */}
      <p className="text-sm text-ink-3">가입 없이, 이 휴대폰에서 바로 시작해요.</p>
    </div>
  );
}

/* ───────── 목업 안의 화면 (실제 화면과 같은 클래스·크기, 375px 기준) ───────── */

function Header({ children }: { children: ReactNode }) {
  return <div className="flex h-12 items-center justify-between px-5 text-[1.0625rem] font-bold">{children}</div>;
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
      <Header>
        점검
        <SettingsIcon boxed={false} />
      </Header>
      <div className="flex flex-col gap-5 px-5 pt-2">
        <p className="page-hint mb-3">장보기 전에 떨어진 물건을 골라요.</p>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-2 underline underline-offset-4">자주 사는 물건 더하기·빼기</p>
          <ul className="grid grid-cols-2 gap-2">
            {items.map((name) => (
              <li key={name} className="relative flex min-h-14 items-center gap-2 rounded-xl border border-transparent bg-paper px-3 font-medium">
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
        <div className="flex flex-col gap-5 px-5 pt-2">
          <p className="page-hint mb-3">더 고르고, 담을 때마다 체크해요.</p>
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
      <div className="flex h-12 items-center gap-2 px-5">
        <span className="size-3 rounded-full bg-brand" />
        <span className="text-[0.9375rem] font-bold tracking-[-0.02em]">챙겨와</span>
        <span className="text-[0.8125rem] text-ink-2">장보기 직전 1분 점검</span>
      </div>
      <div className="flex flex-col gap-5 px-5 pt-2">
        <div className="page-head">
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
          <ul className="rows rows-plain border">
            <li className="row py-3.5">
              <ItemArt name="참기름" />
              <span className="flex-1 font-medium">참기름</span>
              <span className="tag tag-family">가족</span>
            </li>
          </ul>
        </div>
      </div>
      <p className="lp-on2 absolute inset-x-4 top-[408px] rounded-xl bg-ink/90 px-4 py-3 text-[0.9375rem] text-paper">
        넣었어요
      </p>
      <Tap className="lp-tap1" x={188} y={175} />
      <Tap className="lp-tap2" x={188} y={241} />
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
      <div className="flex flex-col gap-5 px-5 pt-2">
        <p className="page-hint mb-3">더 고르고, 담을 때마다 체크해요.</p>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper p-5">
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
      <Tap className="lp-tap1" x={50} y={263} />
      <Tap className="lp-tap2" x={50} y={367} />
      <Tap className="lp-tap3" x={50} y={315} />
    </div>
  );
}
