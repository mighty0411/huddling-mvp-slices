// 점검 후 화면 '장바구니에 담음' 카드 (2026-12-22 사용자 요청: 막대에서 도넛으로)
// 왼쪽은 아래 '다음 장보기' 카드와 같은 모양(이름표 13px → 값 20px), 오른쪽은 도넛.
// 도넛(app/donut.tsx) 80px, 가운데 "0 / 2".
import Donut from "../donut";

export default function BasketDonut({ done, total }: { done: number; total: number }) {
  const left = total - done;
  return (
    <section className="panel flex-row items-center justify-between" aria-label="장바구니에 담음">
      <div className="flex flex-col gap-1">
        <p className="text-[0.8125rem] font-semibold text-ink-3">장바구니에 담음</p>
        <p className="text-xl font-bold tracking-[-0.02em]">
          {total === 0 ? "물건이 없어요" : left === 0 ? "다 담았어요" : `${left}개 남았어요`}
        </p>
      </div>
      <div className="relative size-20 shrink-0">
        <Donut done={done} total={total} size={80} />
        {/* 세 자리 수(120 / 132)도 원 안에 들어가게 그때만 작게 */}
        <p className={`absolute inset-0 grid place-content-center font-bold whitespace-nowrap tabular-nums ${total > 99 ? "text-[0.8125rem]" : "text-[1.0625rem]"}`}>
          {done} / {total}
        </p>
      </div>
    </section>
  );
}
