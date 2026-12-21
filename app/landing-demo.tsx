"use client";

// 랜딩 아이폰 목업 틀 (2026-12-22, docs/design.md '랜딩')
// - 아이폰 테두리 안에 실제 화면(375px 폭)을 0.72배로 작게 넣어요.
// - 아래 1/3은 잘라서 위 2/3만 보여요 (회색 카드 아래 끝에서 잘림).
// - 화면에 보일 때만 움직여요: 보이면 data-play="true" → landing.css의 --play가 running.
// - 그림이라 화면 읽기 프로그램이 읽지 않게 aria-hidden. 안에는 누를 수 있는 것이 없어요.
import { useEffect, useRef, useState, type ReactNode } from "react";
import "./landing.css";

// tinted: 회색 바탕 화면(장보기 목록)이면 상태 표시줄까지 회색
export default function PhoneDemo({ children, tinted = false }: { children: ReactNode; tinted?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setPlay(entry.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-play={play}
      className="lp-demo flex h-[27rem] justify-center overflow-hidden rounded-2xl bg-paper-2 px-5 pt-8 select-none"
    >
      {/* 아이폰 테두리: 화면 375×812를 0.72배 = 270×585, 테두리 7px */}
      <div className="h-[37.5rem] w-[17.75rem] shrink-0 rounded-[2.875rem] bg-ink p-[7px] shadow-[0_12px_32px_-12px_rgb(0_17_20/0.35)]">
        <div className={`relative h-full w-full overflow-hidden rounded-[2.4375rem] ${tinted ? "bg-paper-2" : "bg-paper"}`}>
          <div className="absolute top-0 left-0 h-[812px] w-[375px] origin-top-left scale-[0.72]">
            {/* 상태 표시줄 + 다이내믹 아일랜드 */}
            <div className="relative flex h-[3.25rem] items-center px-8 text-[0.9375rem] font-semibold">
              9:41
              <span className="absolute top-[0.6875rem] left-1/2 h-[2.125rem] w-[7.5rem] -translate-x-1/2 rounded-full bg-ink" />
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
