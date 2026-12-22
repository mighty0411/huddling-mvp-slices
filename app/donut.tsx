// 담음 도넛 (2026-12-22). 점검 화면 담음 카드(80px)만 써요. 장보기 목록 아래 줄은 긴 막대예요.
// 담은 만큼 ink, 나머지는 paper-2. 두께는 지름의 1/10.
export default function Donut({ done, total, size }: { done: number; total: number; size: number }) {
  const stroke = size / 10;
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  const ratio = total ? done / total : 0;
  const c = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90" fill="none" strokeWidth={stroke} aria-hidden>
      <circle cx={c} cy={c} r={r} className="stroke-paper-2" />
      {ratio > 0 && (
        <circle
          cx={c}
          cy={c}
          r={r}
          className="stroke-ink transition-[stroke-dasharray] duration-200"
          strokeLinecap={ratio < 1 ? "round" : "butt"}
          strokeDasharray={`${ratio * length} ${length}`}
        />
      )}
    </svg>
  );
}
