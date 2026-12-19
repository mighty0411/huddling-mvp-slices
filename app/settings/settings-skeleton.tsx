// 장보기 설정 '장보는 날'을 불러오는 동안 보여 주는 뼈대 (docs/design.md 화면 패턴 9)
// 저장된 상태(장보는 날 카드 → 캘린더에 추가 제목·설명 → 버튼 → 안내 두 줄)와 같은 높이로 자리를 잡아,
// 다 불러와도 화면이 덜컥 움직이지 않게 해요. ('자주 사는 물건 수정' 메뉴는 이 위에 있어요.) 2026-12-20 새 화면에 맞춤
export default function SettingsSkeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        장보는 날을 불러오는 중이에요
      </p>
      <div aria-hidden className="flex flex-col gap-5 motion-safe:animate-pulse">
        {/* 장보는 날 카드: 작은 제목 · 요일과 시간 · 알림 시간 · 바꾸기 버튼 */}
        <div className="flex h-[190px] flex-col gap-3 rounded-xl bg-paper-2 p-5">
          <span className="h-4 w-24 rounded-full bg-line/70" />
          <span className="h-7 w-48 rounded-full bg-line/70" />
          <span className="-mt-1.5 h-4 w-36 rounded-full bg-line/70" />
          <span className="mt-auto h-12 rounded-xl bg-line/70" />
        </div>
        {/* 캘린더에 추가 제목 + 설명 두 줄 */}
        <span className="h-6 w-28 rounded-full bg-paper-2" />
        <div className="-mt-2 flex flex-col gap-2">
          <span className="h-4 w-full rounded-full bg-paper-2" />
          <span className="h-4 w-40 rounded-full bg-paper-2" />
        </div>
        {/* 캘린더에 추가 버튼 */}
        <span className="h-14 rounded-xl border border-line" />
        {/* 안내 두 줄 */}
        <span className="h-4 w-64 rounded-full bg-paper-2" />
        <span className="h-4 w-52 rounded-full bg-paper-2" />
      </div>
    </>
  );
}
