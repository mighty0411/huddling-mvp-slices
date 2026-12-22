// 점검 화면 맨 위 진행 막대 (2026-12-22 사용자 결정, 사용자가 준 모양): 주색 막대 + 왼쪽 "1 / 3단계" + 오른쪽 지금 단계 이름.
// 예전 '챙겨와는 이렇게 써요'(점검 전)와 '다음 할 일'(점검 후) 카드는 길다는 의견이 있어서 이걸로 바꿨어요.
// 보기만 하는 표시예요. 누를 수 없어요.
const FLOW = ["물건 고르기", "물건 체크", "장보기 완료"];

// now: 지금 할 단계 (0 = 물건 고르기, 1 = 물건 체크, 2 = 장보기 완료)
export default function NextSteps({ now }: { now: 0 | 1 | 2 }) {
  return (
    // 헤더와 8px만 띄워 붙여요 (화면 위 여백 24px - 16px). 아래 내용과는 32px (화면 간격 20px + mb-3). 점검 전·후가 같아요.
    <section className="-mt-4 mb-3 flex flex-col gap-2" aria-label="장보기 순서">
      <div aria-hidden className="h-2 overflow-hidden rounded-full bg-paper-2">
        <div className="h-full rounded-full bg-brand" style={{ width: `${((now + 1) / FLOW.length) * 100}%` }} />
      </div>
      <p className="flex justify-between text-sm font-semibold text-ink-2">
        <span className="tabular-nums">
          {now + 1} / {FLOW.length}단계
        </span>
        <span>{FLOW[now]}</span>
      </p>
    </section>
  );
}
