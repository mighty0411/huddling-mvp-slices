// 점검 후 화면의 '다음 할 일' 안내 (2026-12-21 사용자 요청: 점검 뒤에 무엇을 할지 몰라서)
// 처음 안내 카드와 같은 모양(번호 24px 주색 원 + 굵은 제목 + 설명). 점검 뒤 남은 순서 4가지.
// 2026-12-21 사용자 결정: 제목만 남겨 짧게. 처음 사용자가 가장 놓치기 쉬운 ④만 설명을 남겨요.
const STEPS: { title: string; desc?: string }[] = [
  { title: "떨어진 물건 더 고르기" },
  { title: "가족에게 빠진 것 묻기" },
  { title: "마트에서 담으며 체크" },
  { title: "장보기 완료 누르기", desc: "끝내야 다음 장보기 때 다시 점검할 수 있어요." },
];

export default function NextSteps() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-paper-2 p-5" aria-labelledby="next-steps-title">
      <h2 id="next-steps-title" className="text-base font-bold">
        다음 할 일
      </h2>
      <ol className="flex flex-col gap-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span aria-hidden className="mt-px grid size-6 shrink-0 place-content-center rounded-full bg-brand text-[0.8125rem] font-bold text-white">
              {i + 1}
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-base font-bold">{s.title}</p>
              {s.desc && <p className="text-sm text-ink-2">{s.desc}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
