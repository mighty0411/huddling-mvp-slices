// 로그인 정보가 없을 때 (2026-12-21 모든 화면 통일): 장보기 목록과 같은 그림 카드 + 처음 화면으로 가는 주 버튼.
// 처음 화면(/)이 가입 없이 바로 로그인해 줘요 (S1).
import EmptyCard from "./list/empty-card";

export default function NeedStart() {
  return (
    <EmptyCard
      art="memo"
      title="먼저 시작해 주세요"
      desc="처음 화면을 열면 가입 없이 바로 준비돼요."
      href="/"
      cta="처음 화면으로 가기"
      primary
    />
  );
}
