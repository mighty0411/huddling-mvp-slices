// 점검 후 화면의 '다음 할 일' 안내 (2026-12-21 사용자 요청: 점검 뒤에 무엇을 할지 몰라서)
// 처음 안내 카드와 같은 모양(번호 24px 흰 원 + 검은 숫자, 2026-12-21: 주색 원에서 바꿈. 파란색은 버튼에만 + 굵은 제목 + 설명). 점검 뒤 남은 순서 4가지.
// 2026-12-21: 제목만 남겨 짧게 했다가, 같은 날 사용자 요청으로 "너무 짧아져서" 각 단계 설명을 다시 넣었어요.
const STEPS: { title: string; desc?: string }[] = [
  { title: "떨어진 물건 고르기", desc: "빠뜨린 건 '장보기 목록 보기'에서 더 골라요." },
  { title: "가족에게 빠진 것 묻기", desc: "장보기 목록 맨 위 카드로 링크를 보내요." },
  { title: "마트에서 담으며 체크", desc: "담을 때마다 장보기 목록에서 체크해요." },
  { title: "장보기 완료 누르기", desc: "끝내야 다음 장보기 때 다시 점검할 수 있어요." },
];

// 2026-12-22 사용자 결정: 처음 안내 카드와 ②③④ 설명은 같은 문장, ①만 상황에 맞게 달라요.
// 2026-12-22 사용자 결정: 다른 카드는 흰 바탕 + 테두리로 바꿨지만, 이 카드만 회색 바탕 + 흰 번호 원(연한 회색 테두리)으로 둬요
export default function NextSteps() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-paper-2 p-5" aria-labelledby="next-steps-title">
      <h2 id="next-steps-title" className="text-xl font-bold tracking-[-0.02em]">
        다음 할 일
      </h2>
      <ol className="flex flex-col gap-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span aria-hidden className="mt-px grid size-6 shrink-0 place-content-center rounded-full border border-line bg-paper text-[0.8125rem] font-bold text-ink">
              {i + 1}
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-base font-bold">{s.title}</p>
              {s.desc && <p className="text-sm text-ink-2">{s.desc}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
