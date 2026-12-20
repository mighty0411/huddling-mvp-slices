"use client";

// 맨 위 헤더 - docs/design.md 4번 화면 패턴 '헤더'
// - 장보는 사람 화면(점검, 장보기 목록, 장보기 설정, 자주 사는 물건): 지금 화면 이름을 보여 줘요. 이 글자가 화면 제목(h1)이에요.
// - 처음 화면(/)과 가족 링크 화면(/f/...): 처음 보는 사람도 무슨 서비스인지 알 수 있게 서비스 이름을 보여 줘요.
import { usePathname } from "next/navigation";

// 화면 이름 + 이 화면에서 할 일 한 줄 (2026-12-20: 처음 쓰는 사람이 "여기서 뭘 하지?"를 바로 알게)
const titles: Record<string, { title: string; hint: string }> = {
  "/check": { title: "점검", hint: "장보기 전에 떨어진 물건을 골라요." },
  "/list": { title: "장보기 목록", hint: "마트에서 담을 때마다 체크해요." },
  "/list/add": { title: "자주 사는 물건에서 고르기", hint: "이번 장보기에 더 살 것을 골라요." },
  "/settings": { title: "장보기 설정", hint: "물건 목록과 장보러 가는 때를 정해요." },
  "/items": { title: "자주 사는 물건", hint: "점검 때 훑어볼 물건을 빼고 더해요." },
};

export function Brand() {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden className="size-3 rounded-full bg-cyan ring-1 ring-ink/80" />
      <span className="text-[0.9375rem] font-bold tracking-[-0.02em]">챙겨와</span>
      {/* 설명 줄: 이름만으로는 무엇을 하는지 모를 수 있어서 옆에 함께 보여 줘요 */}
      <span className="text-[0.8125rem] text-ink-2">장보기 직전 1분 점검</span>
    </div>
  );
}

export default function PageHeader() {
  const pathname = usePathname();
  const page = titles[pathname];

  return page ? (
    <div className="flex flex-col gap-0.5">
      <h1 className="text-[1.375rem] leading-tight font-bold tracking-[-0.02em]">{page.title}</h1>
      <p className="text-sm text-ink-2">{page.hint}</p>
    </div>
  ) : (
    <Brand />
  );
}
