// 물건 그림 (2026-12-21): 체크칸 옆 28px(체크칸 높이와 같음) 그림. 바탕 동그라미 없이 그림만.
// 스타일(2026-12-21 사용자 참고 이미지): 선 없는 납작한 그림, 왼쪽은 밝게 · 오른쪽 반은 한 톤 어둡게.
// - 기본 물건 20개(supabase/migrations/..._s3_edit_frequent_items.sql)와 참기름(랜딩·가족 화면 보기로 나와요)만 그림이 있어요.
// - 직접 더한 물건처럼 그림이 없는 이름은 회색 장바구니로 보여요.
// - 그림은 꾸밈이라 화면 읽기 프로그램에는 읽히지 않아요 (aria-hidden).
import type { ReactNode } from "react";

// 같은 모양을 두 번 그려요: 전체는 밝은 색(a), 오른쪽 반(x ≥ 16)은 어두운 색(b).
function T({ d, a, b }: { d: string; a: string; b: string }) {
  return (
    <>
      <path d={d} fill={a} />
      <path d={d} fill={b} clipPath="url(#ia-right)" />
    </>
  );
}

const ART: Record<string, ReactNode> = {
  우유: (
    <>
      <T d="M10 11l2.5-4h7l2.5 4v16a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 10 27z" a="#EEF6FC" b="#D2E6F4" />
      <T d="M12.5 7h7V4.5h-7z" a="#4A90D9" b="#3A78BF" />
      <T d="M10 15h12v7H10z" a="#4A90D9" b="#3A78BF" />
    </>
  ),
  계란: <T d="M16 4c5 0 9 8 9 14a9 9 0 0 1-18 0C7 12 11 4 16 4z" a="#F6E7CE" b="#E9D3AF" />,
  두부: (
    <>
      <T d="M5 12h22v13a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 5 25z" a="#F6F0DE" b="#E6DCC0" />
      <path d="M5 12l4-4h14l4 4z" fill="#FBF8EE" />
    </>
  ),
  요구르트: (
    <>
      <T d="M11 10h10l-.8 4c1.6 1.6 1.6 4 .8 5.6l.8 7.4a1.5 1.5 0 0 1-1.5 1.5h-8.6A1.5 1.5 0 0 1 10.2 27l.8-7.4c-.8-1.6-.8-4 .8-5.6z" a="#F9C4CE" b="#F0A3B3" />
      <T d="M10.5 5.5h11v4.5h-11z" a="#E8485F" b="#CF3049" />
    </>
  ),
  치즈: (
    <>
      <T d="M4 21L24 9l4 4v13H4z" a="#FFD24D" b="#F2B630" />
      <circle cx="11" cy="21" r="2" fill="#E9A81E" />
      <circle cx="21" cy="19" r="1.5" fill="#D9951A" />
      <circle cx="22" cy="24" r="1.7" fill="#D9951A" />
    </>
  ),
  양파: (
    <>
      <T d="M16 5c-1 5-10 7-10 14a10 9 0 0 0 20 0c0-7-9-9-10-14z" a="#F2A862" b="#E07F3A" />
      <path d="M15 3.5h2l-.4 3h-1.2z" fill="#B9773E" />
    </>
  ),
  대파: (
    <>
      <path d="M14 15C12 10 10 6 7 3l2-1c3 3 5 7 6 12zM17 15c2-5 4-9 7-12l2 1c-3 3-5 7-6 11z" fill="#5FB043" />
      <path d="M15 14.5V2.5h2v12z" fill="#77C450" />
      <T d="M12.5 14h7v13a3.5 3.5 0 0 1-7 0z" a="#F4F7EC" b="#DDE6CC" />
    </>
  ),
  감자: (
    <>
      <T d="M5 18c0-7 5-11 12-11s10 4 10 10-4 10-12 10C9 27 5 23 5 18z" a="#E6B865" b="#CC9842" />
      <circle cx="11" cy="15" r="1" fill="#B98535" />
      <circle cx="20" cy="13" r="1" fill="#A8772D" />
      <circle cx="18" cy="22" r="1" fill="#A8772D" />
    </>
  ),
  콩나물: (
    <>
      <path d="M9 8c0 8 2 13 4 20M16 7c0 8-.5 14-.5 21M23 9c-1 8-3 13-5 19" stroke="#E7EDD6" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <ellipse cx="9" cy="6.5" rx="3" ry="2.4" fill="#F7D24A" />
      <ellipse cx="16" cy="5.5" rx="3" ry="2.4" fill="#F7D24A" />
      <ellipse cx="23" cy="7.5" rx="3" ry="2.4" fill="#EDBF2C" />
    </>
  ),
  바나나: (
    <>
      <T d="M5 9c1 10 8 17 19 16 2 0 3-1 3-2.5-10 0-15-5-17-13z" a="#FFDB45" b="#F2BC24" />
      <path d="M5 9L3.5 5.5l3 .5zM26 23.5l2 .5-1 1.5z" fill="#7A5530" />
    </>
  ),
  쌀: (
    <>
      <path d="M6 15c0-5 4.5-8 10-8s10 3 10 8z" fill="#F7FAFB" />
      <path d="M16 7c5.5 0 10 3 10 8H16z" fill="#E4EBED" />
      <T d="M4 15h24a12 11 0 0 1-24 0z" a="#6A8C9B" b="#4E6F7D" />
    </>
  ),
  라면: (
    <>
      <path d="M20 2.5l-4 13M24.5 3.5l-5.5 12" stroke="#8A5A33" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 15c1.5-3 3 0 4.5-3s3 0 4.5-3 3 0 4.5-3 3 0 4.5 1" stroke="#F7C948" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <T d="M4 15h24a12 11 0 0 1-24 0z" a="#EF5A6E" b="#D43C52" />
    </>
  ),
  식용유: (
    <>
      <T d="M13 9.5h6v3l3.5 3.5v11a1.5 1.5 0 0 1-1.5 1.5H11A1.5 1.5 0 0 1 9.5 27V16l3.5-3.5z" a="#FFD84D" b="#F0BE28" />
      <rect x="12.5" y="5" width="7" height="4.5" rx="1" fill="#4CB860" />
      <rect x="12" y="18" width="8" height="5.5" rx="1" fill="#FFF6D6" />
    </>
  ),
  간장: (
    <>
      <T d="M13 10h6v3l3.5 3.5v10.5a1.5 1.5 0 0 1-1.5 1.5H11A1.5 1.5 0 0 1 9.5 27V16.5l3.5-3.5z" a="#5A382A" b="#3E261C" />
      <rect x="12.5" y="5" width="7" height="5" rx="1" fill="#E8485F" />
      <rect x="12" y="18" width="8" height="6" rx="1" fill="#F3E6D6" />
    </>
  ),
  // 참기름 (2026-12-22 사용자 요청): 간장·식용유와 헷갈리지 않게 목이 길고 날씬한 병 + 노란 뚜껑 + 참깨 상표
  참기름: (
    <>
      <T d="M14 7h4v5.5c0 2 3.5 3 3.5 6v8.5a1.5 1.5 0 0 1-1.5 1.5h-8a1.5 1.5 0 0 1-1.5-1.5v-8.5c0-3 3.5-4 3.5-6z" a="#B8682F" b="#984F1F" />
      <rect x="13.25" y="3" width="5.5" height="4.5" rx="1" fill="#F6C338" />
      <rect x="12" y="18.5" width="8" height="7" rx="1" fill="#FFF3D9" />
      <path d="M16 19.8c1.5 1.3 1.9 2.3 1.9 3a1.9 1.9 0 0 1-3.8 0c0-.7.4-1.7 1.9-3z" fill="#D99A3D" />
    </>
  ),
  휴지: (
    <>
      <T d="M6 9h16v15a8 3.5 0 0 1-16 0z" a="#F1F4F5" b="#D9E1E3" />
      <ellipse cx="14" cy="9" rx="8" ry="3.5" fill="#E4EAEC" />
      <ellipse cx="14" cy="9" rx="2.6" ry="1.2" fill="#B9C5C8" />
      <path d="M22 14h5v12h-5z" fill="#E4EAEC" />
    </>
  ),
  키친타월: (
    <>
      <T d="M9 4h14v24H9z" a="#F3F6F7" b="#DCE4E7" />
      <path d="M9 10h14v1.6H9zM9 17h14v1.6H9zM9 24h14v1.6H9z" fill="#7FC4EC" />
    </>
  ),
  주방세제: (
    <>
      <path d="M14 13V8.5h4V13zM16 8.5V5.5h6v2h-4" fill="#2F8A56" />
      <T d="M10 13h12v13.5a1.5 1.5 0 0 1-1.5 1.5h-9a1.5 1.5 0 0 1-1.5-1.5z" a="#86DBA6" b="#5EC085" />
      <circle cx="16" cy="20" r="2.6" fill="#E8F8EE" />
    </>
  ),
  세탁세제: (
    <>
      <rect x="11" y="3.5" width="6" height="4.5" rx="1" fill="#2F5FA8" />
      <T d="M6 11a3 3 0 0 1 3-3h10l5 5v13.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 6 26.5z" a="#73ABF2" b="#4D8DE0" />
      <rect x="9.5" y="16" width="10" height="7.5" rx="1.5" fill="#EAF3FD" />
    </>
  ),
  물티슈: (
    <>
      <T d="M4 11a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" a="#C3E8F6" b="#A3D9EE" />
      <rect x="10" y="11.5" width="12" height="5.5" rx="2.75" fill="#FFFFFF" />
    </>
  ),
  쓰레기봉투: (
    <>
      <path d="M11.5 11l-2.5-6 7 3.5 7-3.5-2.5 6z" fill="#55686D" />
      <T d="M10 11c-3.5 3.5-4.5 8-4.5 11a4.5 4.5 0 0 0 4.5 4.5h12a4.5 4.5 0 0 0 4.5-4.5c0-3-1-7.5-4.5-11z" a="#71858A" b="#55686D" />
    </>
  ),
};

// 그림이 없는 물건: 회색 장바구니
const FALLBACK = (
  <>
    <path d="M10.5 11l3-6M21.5 11l-3-6" stroke="#7D8C90" strokeWidth="2" strokeLinecap="round" />
    <T d="M4 11h24l-2 13a3 3 0 0 1-3 2.5H9A3 3 0 0 1 6 24z" a="#A9B6B9" b="#8A999D" />
  </>
);

// 같은 물건을 다르게 부르는 이름 (가정: 자주 쓸 만한 것만 넣었어요)
const ALIAS: Record<string, string> = { 달걀: "계란", 파: "대파", 요거트: "요구르트", 휴지통봉투: "쓰레기봉투" };

export default function ItemArt({ name }: { name: string }) {
  const key = name.trim().replace(/\s+/g, "");
  // 직접 적은 이름이 "constructor" 같은 내장 이름이어도 화면이 깨지지 않게, 우리가 넣은 이름만 찾아요.
  const name2 = Object.hasOwn(ALIAS, key) ? ALIAS[key] : key;
  const art = Object.hasOwn(ART, name2) ? ART[name2] : FALLBACK;
  return (
    <svg viewBox="0 0 32 32" aria-hidden className="size-7 shrink-0">
      <defs>
        <clipPath id="ia-right">
          <rect x="16" y="0" width="16" height="32" />
        </clipPath>
      </defs>
      {art}
    </svg>
  );
}
