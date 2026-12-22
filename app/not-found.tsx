// 없는 주소를 열었을 때 (2026-12-21). Next.js 기본 영어 화면 대신 우리 그림 카드를 보여 줘요.
// 2026-12-22 사용자 요청: 다른 빈 화면과 같은 회색 바탕 + 테두리 없는 흰 카드 (page-tinted).
import EmptyCard from "./list/empty-card";

export default function NotFound() {
  return (
    <main className="page page-tinted">
      <EmptyCard
        art="memo"
        title="없는 화면이에요"
        desc="주소를 다시 확인하거나 점검 화면으로 가 주세요."
        href="/check"
        cta="점검으로 가기"
      />
    </main>
  );
}
