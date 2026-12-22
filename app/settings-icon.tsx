// 장보기 설정 아이콘 (조절 막대, 선 모양 24px). 하단 탭과 점검 화면 헤더가 같이 써요.
// boxed: 하단 탭은 둥근 네모 틀이 있고, 헤더는 틀 없이 막대만 있어요 (2026-12-22 사용자 요청).
export default function SettingsIcon({ boxed = true }: { boxed?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {boxed ? (
        <>
          <rect x="3" y="3.5" width="18" height="17" rx="4" />
          <path d="M6.8 9h10.4M6.8 15h10.4" />
          <circle cx="14.5" cy="9" r="2" fill="#fff" />
          <circle cx="9.5" cy="15" r="2" fill="#fff" />
        </>
      ) : (
        <>
          <path d="M3.5 8h17M3.5 16h17" />
          <circle cx="15.5" cy="8" r="2.6" fill="#fff" />
          <circle cx="8.5" cy="16" r="2.6" fill="#fff" />
        </>
      )}
    </svg>
  );
}
