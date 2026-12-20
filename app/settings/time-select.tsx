"use client";
// S4. 집에서 나가는 시간 고르기 (2026-12-20, docs/design.md '시간 고르기')
// 휴대폰·브라우저 기본 셀렉트는 펼친 목록 모양을 바꿀 수 없어서 직접 만들었어요.
// - 닫힌 칸: 입력 칸(52px)과 같은 모양. 글자와 ⌄ 아이콘 모두 양쪽 16px 안쪽에
// - 펼친 목록: 칸 바로 아래 흰 상자. 한 줄 48px, 고른 시간은 시안 바탕 + ✓
// - 키보드: ↑↓ 옮기기, Enter 고르기, Esc 닫기. 화면 읽기 프로그램용 listbox 규칙을 따라요.
// 폼으로는 hidden input(name)으로 값을 보내요.
import { useEffect, useId, useRef, useState } from "react";
import { timeLabel } from "./schedule";

export default function TimeSelect({
  name,
  value,
  options,
  onChange,
  label,
  placeholder = "시간 고르기",
}: {
  name: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0); // 키보드로 가리키는 줄
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  // 펼치면 고른 시간(없으면 첫 줄)을 가리키고, 그 줄이 목록 가운데쯤 보이게 해요
  const openList = () => {
    const i = Math.max(0, options.indexOf(value));
    setActive(i);
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return;
    const list = listRef.current;
    list?.focus();
    const row = list?.children[active] as HTMLElement | undefined;
    if (list && row) list.scrollTop = row.offsetTop - list.clientHeight / 2 + row.clientHeight / 2;
    // 바깥을 누르면 닫혀요
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // active는 펼칠 때 한 번만 맞춰요
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const move = (i: number) => {
      const n = Math.min(options.length - 1, Math.max(0, i));
      setActive(n);
      (listRef.current?.children[n] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" });
    };
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(options.length - 1);
    else if (e.key === "Enter" || e.key === " ") pick(options[active]);
    else if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={rootRef} className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${value ? timeLabel(value) : placeholder}`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={`field flex items-center justify-between gap-3 text-left ${open ? "border-ink" : ""}`}
      >
        <span className={value ? "" : "text-ink-3"}>{value ? timeLabel(value) : placeholder}</span>
        <svg
          viewBox="0 0 24 24"
          className={`size-5 shrink-0 text-ink-2 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${id}-${active}`}
          onKeyDown={onKey}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-xl border border-line bg-paper p-1.5 shadow-[0_8px_24px_-12px_rgb(0_17_20/0.35)] outline-none"
        >
          {options.map((t, i) => {
            const on = t === value;
            return (
              <li
                key={t}
                id={`${id}-${i}`}
                role="option"
                aria-selected={on}
                onClick={() => pick(t)}
                onPointerMove={() => setActive(i)}
                className={`flex min-h-12 cursor-pointer items-center justify-between rounded-lg px-3 ${
                  on ? "bg-brand font-semibold text-paper" : i === active ? "bg-paper-2" : ""
                }`}
              >
                {timeLabel(t)}
                {on && (
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
