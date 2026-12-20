// 장보기 설정을 불러오는 동안 보여 주는 뼈대 (docs/design.md 화면 패턴 9)
// 저장된 상태(같은 모양 회색 카드 3개 → 안내 한 줄)와 같은 높이로 자리를 잡아,
// 다 불러와도 화면이 덜컥 움직이지 않게 해요. 2026-12-20 카드 3개에 맞춤
function CardBone({ height, lines }: { height: string; lines: string[] }) {
  return (
    <div className={`flex flex-col gap-3 rounded-xl bg-paper-2 p-5 ${height}`}>
      <span className="h-4 w-24 rounded-full bg-line/70" />
      {lines.map((w, i) => (
        <span key={i} className={`h-5 rounded-full bg-line/70 ${w}`} />
      ))}
      <span className="mt-auto h-12 rounded-xl bg-line/70" />
    </div>
  );
}

export default function SettingsSkeleton() {
  return (
    <>
      <p className="sr-only" role="status">
        장보기 설정을 불러오는 중이에요
      </p>
      <div aria-hidden className="flex flex-col gap-5 motion-safe:animate-pulse">
        {/* 자주 사는 물건 · 장보러 나가는 때 · 캘린더 알림 */}
        <CardBone height="h-[186px]" lines={["w-16", "w-44"]} />
        <CardBone height="h-[186px]" lines={["w-48", "w-36"]} />
        <CardBone height="h-[237px]" lines={["w-full", "w-40"]} />
        {/* 안내 한 줄 */}
        <span className="h-4 w-52 rounded-full bg-paper-2" />
      </div>
    </>
  );
}
