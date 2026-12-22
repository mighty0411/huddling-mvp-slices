// 가족 링크를 불러오는 동안 보여 주는 뼈대 (2026-12-21, design.md 화면 패턴 9).
// 열린 링크 화면과 같은 자리: 큰 제목 → 설명 한 줄 → 입력 칸(52px) → 더하기 버튼(56px).
// 닫힌·없는 링크일 수도 있어서 제목 글자는 미리 보여 주지 않아요.
export default function FamilySkeleton() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">불러오는 중이에요…</span>
      <div aria-hidden className="flex flex-col gap-5 motion-safe:animate-pulse">
        <div className="page-head">
          <span className="flex h-[2.0625rem] items-center">
            <span className="h-6 w-40 rounded-full bg-paper-2" />
          </span>
          <span className="flex h-6 items-center">
            <span className="h-3.5 w-52 rounded-full bg-paper-2" />
          </span>
        </div>
        <div className="flex flex-col gap-3">
          <span className="h-13 rounded-xl border border-line bg-paper" />
          <span className="h-14 rounded-xl bg-paper-2" />
        </div>
      </div>
    </div>
  );
}
