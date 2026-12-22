// 담음 도넛 (2026-12-22). 점검 화면 카드(80px)와 장보기 목록 아래 줄(28px)이 같이 써요.
// 담은 만큼 ink, 나머지는 paper-2. 두께는 지름의 1/10 (작은 것은 잘 보이게 4px).
export default function Donut({ done, total, size }: { done: number; total: number; size: 28 | 80 }) {
  const stroke = size === 80 ? 8 : 4;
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
