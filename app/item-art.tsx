// 물건 그림 (2026-12-21, 시안 B-1): 체크칸 옆 28px 동그라미 안에 작은 그림을 보여요.
// - 기본 물건 20개(supabase/migrations/..._s3_edit_frequent_items.sql)만 그림이 있어요.
// - 직접 더한 물건처럼 그림이 없는 이름은 회색 장바구니로 보여요.
// - 그림은 꾸밈이라 화면 읽기 프로그램에는 읽히지 않아요 (aria-hidden).
import type { ReactNode } from "react";

const ART: Record<string, ReactNode> = {
  우유: (
    <>
      <path d="M11 6h10v4l3 4v13a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V14l3-4z" fill="#fff" stroke="#3D5256" strokeWidth="1.5" />
      <path d="M8.8 17h14.4v6H8.8z" fill="#7FD4F5" />
      <rect x="11" y="4" width="10" height="3" rx="1" fill="#3D5256" />
    </>
  ),
  계란: (
    <>
      <ellipse cx="16" cy="17" rx="8" ry="10" fill="#FFF6E5" stroke="#C9A46A" strokeWidth="1.5" />
      <ellipse cx="13" cy="13" rx="2" ry="3" fill="#fff" />
    </>
  ),
  두부: (
    <>
      <path d="M6 13l10-5 10 5v9l-10 5-10-5z" fill="#FFFDF6" stroke="#CFC3A2" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 13l10 5 10-5M16 18v9" stroke="#CFC3A2" strokeWidth="1.5" fill="none" />
    </>
  ),
  요구르트: (
    <>
      <path d="M11 9h10l-1 4c2 2 2 4 1 6l1 8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2l1-8c-1-2-1-4 1-6z" fill="#FFF1F3" stroke="#E38A9A" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="10.5" y="5" width="11" height="4" rx="1.5" fill="#E8485F" />
    </>
  ),
  치즈: (
    <>
      <path d="M4 22l20-12 4 4v12H4z" fill="#FFD25A" stroke="#D9A21F" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="12" cy="21" r="1.8" fill="#D9A21F" />
      <circle cx="20" cy="18.5" r="1.4" fill="#D9A21F" />
      <circle cx="22" cy="23" r="1.6" fill="#D9A21F" />
    </>
  ),
  양파: (
    <>
      <path d="M16 6c-1 4-9 6-9 13a9 8 0 0 0 18 0c0-7-8-9-9-13z" fill="#E6B06A" stroke="#B9813A" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M16 9c-2 4-4 7-4 13M16 9c2 4 4 7 4 13" stroke="#B9813A" strokeWidth="1.2" fill="none" />
      <path d="M14 27h4" stroke="#8A5A2B" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  대파: (
    <>
      <rect x="13" y="13" width="6" height="15" rx="3" fill="#F4F8EE" stroke="#BFD6A8" />
      <path d="M14 14C12 9 10 6 8 3M16 14V3M18 14c2-5 4-8 6-11" stroke="#4CB860" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  ),
  감자: (
    <>
      <path d="M6 18c0-6 5-10 11-10s9 4 9 9-4 9-11 9c-5 0-9-3-9-8z" fill="#D9A66B" stroke="#A8743C" strokeWidth="1.5" />
      <circle cx="12" cy="15" r="1" fill="#A8743C" />
      <circle cx="19" cy="13" r="1" fill="#A8743C" />
      <circle cx="17" cy="21" r="1" fill="#A8743C" />
    </>
  ),
  콩나물: (
    <>
      <path d="M10 9c0 7 2 12 4 19M17 8c0 7-1 13-1 20M23 10c-1 7-3 12-5 18" stroke="#E7EDD9" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M10 9c0 7 2 12 4 19M17 8c0 7-1 13-1 20M23 10c-1 7-3 12-5 18" stroke="#B9C7A0" strokeWidth="0.8" strokeLinecap="round" fill="none" />
      <ellipse cx="10" cy="7.5" rx="2.6" ry="2.2" fill="#F7D24A" />
      <ellipse cx="17" cy="6.5" rx="2.6" ry="2.2" fill="#F7D24A" />
      <ellipse cx="23" cy="8.5" rx="2.6" ry="2.2" fill="#F7D24A" />
    </>
  ),
  바나나: (
    <>
      <path d="M6 10c1 9 7 15 17 14 2 0 3-1 3-2-9 0-14-5-16-12z" fill="#FFD84D" stroke="#D9A21F" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 10l-1-3 3 .5z" fill="#6B4A2B" />
    </>
  ),
  쌀: (
    <>
      <path d="M5 16h22a11 10 0 0 1-22 0z" fill="#5C7D8C" />
      <path d="M7 16c0-5 4-8 9-8s9 3 9 8z" fill="#fff" stroke="#C9D3D5" strokeWidth="1.2" />
    </>
  ),
  라면: (
    <>
      <path d="M5 15h22a11 10 0 0 1-22 0z" fill="#E8485F" />
      <path d="M8 15c1-2 2 0 3-2s2 0 3-2 2 0 3-2 2 0 3-2 2 0 3 0 1 2 2 2" stroke="#F7C948" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M20 3l-4 12M24 4l-5 11" stroke="#6B4A2B" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  식용유: (
    <>
      <path d="M13 9h6v3l3 3v12a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V15l3-3z" fill="#FFE27A" stroke="#D9A21F" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="12.5" y="5" width="7" height="4" rx="1" fill="#4CB860" />
      <rect x="11.5" y="18" width="9" height="5" rx="1" fill="#fff" />
    </>
  ),
  간장: (
    <>
      <path d="M13 10h6v3l3 3v11a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V16l3-3z" fill="#4A2E22" stroke="#2E1C14" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="12.5" y="5" width="7" height="5" rx="1" fill="#E8485F" />
      <rect x="11.5" y="18" width="9" height="6" rx="1" fill="#F3E6D6" />
    </>
  ),
  휴지: (
    <>
      <path d="M6 9v14a8 3.5 0 0 0 16 0V9" fill="#fff" stroke="#9AA8AB" strokeWidth="1.5" />
      <ellipse cx="14" cy="9" rx="8" ry="3.5" fill="#fff" stroke="#9AA8AB" strokeWidth="1.5" />
      <ellipse cx="14" cy="9" rx="2.5" ry="1.2" fill="#C9D3D5" />
    </>
  ),
  키친타월: (
    <>
      <rect x="9" y="5" width="12" height="22" rx="2" fill="#fff" stroke="#9AA8AB" strokeWidth="1.5" />
      <path d="M9 11h12M9 17h12M9 23h12" stroke="#7FD4F5" strokeWidth="1.5" />
      <path d="M21 9h4v16h-4" fill="#fff" stroke="#9AA8AB" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  주방세제: (
    <>
      <path d="M11 13h10v13a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="#7ED6A0" stroke="#3C9A63" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14 13V9h4v4M16 9V6h5" stroke="#3C9A63" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
      <circle cx="16" cy="20" r="2.5" fill="#fff" />
    </>
  ),
  세탁세제: (
    <>
      <path d="M7 11a3 3 0 0 1 3-3h9l4 4v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="#6FA8F0" stroke="#3B72C0" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M19 8v4h4" stroke="#3B72C0" strokeWidth="1.5" fill="none" />
      <rect x="10" y="16" width="9" height="7" rx="1.5" fill="#fff" />
      <rect x="12" y="4" width="5" height="4" rx="1" fill="#3B72C0" />
    </>
  ),
  물티슈: (
    <>
      <rect x="5" y="10" width="22" height="14" rx="4" fill="#DDF3FB" stroke="#7FB8CC" strokeWidth="1.5" />
      <rect x="11" y="12.5" width="10" height="5" rx="2.5" fill="#fff" stroke="#7FB8CC" strokeWidth="1.2" />
    </>
  ),
  쓰레기봉투: (
    <>
      <path d="M10 12c-3 3-4 7-4 10a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4c0-3-1-7-4-10z" fill="#5F7276" stroke="#3D5256" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 12l-2-5 6 3 6-3-2 5" fill="#5F7276" stroke="#3D5256" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
};

// 그림이 없는 물건: 회색 장바구니
const FALLBACK = (
  <>
    <path d="M5 8h3l3 13h12l2-9H10" fill="none" stroke="#5F7276" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="13" cy="25" r="1.8" fill="#5F7276" />
    <circle cx="21" cy="25" r="1.8" fill="#5F7276" />
  </>
);

// 같은 물건을 다르게 부르는 이름 (가정: 자주 쓸 만한 것만 넣었어요)
const ALIAS: Record<string, string> = { 달걀: "계란", 파: "대파", 요거트: "요구르트", 휴지통봉투: "쓰레기봉투" };

export default function ItemArt({ name, onCyan = false }: { name: string; onCyan?: boolean }) {
  const key = name.trim().replace(/\s+/g, "");
  const art = ART[key] ?? ART[ALIAS[key] ?? ""] ?? FALLBACK;
  return (
    <span
      aria-hidden
      className={`grid size-7 shrink-0 place-items-center rounded-full ${onCyan ? "bg-paper" : "bg-paper-2"}`}
    >
      <svg viewBox="0 0 32 32" className="size-[22px]">
        {art}
      </svg>
    </span>
  );
}
