// 장보기 설정을 불러오는 동안 보여 주는 뼈대 (docs/design.md 화면 패턴 9)
// 저장된 상태(같은 모양 회색 카드 3개 → 안내 한 줄)와 같은 높이로 자리를 잡아,
// 다 불러와도 화면이 덜컥 움직이지 않게 해요. 2026-12-20 카드 3개에 맞춤
// icon: 오른쪽 작은 연필 버튼 자리(①②), 없으면 아래 큰 버튼 자리(③)
function CardBone({ height, lines, icon = false }: { height: string; lines: string[]; icon?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 rounded-xl bg-paper-2 p-5 ${height}`}>
      <div className="flex flex-1 flex-col gap-3">
        <span className="h-4 w-24 rounded-full bg-line/70" />
        {lines.map((w, i) => (
          <span key={i} className={`h-5 rounded-full bg-line/70 ${w}`} />
        ))}
        {!icon && <span className="mt-auto h-12 rounded-xl bg-line/70" />}
      </div>
      {icon && <span className="size-12 self-center rounded-xl bg-line/70" />}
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
        {/* 자주 사는 물건 · 장보러 나가는 때 · 캘린더 알림 (카드 사이 12px, 진짜 화면과 같게) */}
        <div className="flex flex-col gap-3">
          <CardBone height="h-[126px]" lines={["w-16", "w-44"]} icon />
          <CardBone height="h-[126px]" lines={["w-48", "w-36"]} icon />
          <CardBone height="h-[178px]" lines={["w-32", "w-40", "w-full"]} icon />
        </div>
        {/* 안내 한 줄 */}
        <span className="h-4 w-52 rounded-full bg-paper-2" />
      </div>
    </>
  );
}
