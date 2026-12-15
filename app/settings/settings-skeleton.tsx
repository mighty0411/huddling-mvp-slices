// 설정 화면 '장보기 요일·시간'을 불러오는 동안 보여 주는 뼈대 (2026-12-16 추가, docs/design.md 화면 패턴 9)
// 저장된 상태(요일 안내 카드 → 안내 한 줄 → 바꾸기 → 요일·시간 칸 → 저장)와 같은 높이로 자리를 잡아,
// 다 불러와도 화면이 덜컥 움직이지 않게 해요. ('자주 사는 물건' 메뉴는 이 위에 있어요.)
export default function SettingsSkeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        장보기 요일·시간을 불러오는 중이에요
      </p>
      <div aria-hidden className="flex flex-col gap-5 motion-safe:animate-pulse">
        {/* 요일 안내 카드 */}
        <div className="flex h-[188px] flex-col gap-3 rounded-xl bg-paper-2 p-5">
          <span className="h-6 w-48 rounded-full bg-line/70" />
          <span className="h-14 rounded-xl bg-line/70" />
          <span className="h-3.5 w-56 rounded-full bg-line/70" />
        </div>
        {/* 안내 한 줄 */}
        <span className="h-5 w-52 rounded-full bg-paper-2" />
        {/* 바꾸기 제목 */}
        <span className="mt-2 h-7 w-16 rounded-full bg-paper-2" />
        {/* 요일 · 시간 칸 + 저장 */}
        <div className="flex flex-col gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="flex h-[78px] flex-col gap-2">
              <span className="h-4 w-10 rounded-full bg-paper-2" />
              <span className="flex-1 rounded-xl border border-line" />
            </div>
          ))}
          <span className="h-14 rounded-xl border border-line" />
        </div>
      </div>
    </>
  );
}
