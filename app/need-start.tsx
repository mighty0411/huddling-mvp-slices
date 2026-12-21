// 로그인 정보가 없을 때 (2026-12-21 모든 화면 통일): 장보기 목록과 같은 그림 카드 + 처음 화면으로 가는 주 버튼.
// 2026-12-22 사용자 요청: 다섯 화면 모두 장보기 목록 '수고했어요'와 같은 회색 바탕 + 테두리 없는 흰 카드로 통일 (need-start, app/globals.css).
//   [시작하기]는 장보기 설정의 [취소]와 같은 테두리 버튼(btn-secondary, 48px)으로 (같은 날 사용자 요청).
// [시작하기](/start)가 가입 없이 바로 로그인해 줘요 (S1). 2026-12-22: 처음 화면(/)이 랜딩이 되어 /start로 바로 보내요.
import EmptyCard from "./list/empty-card";

export default function NeedStart() {
  return (
    <EmptyCard
      art="memo"
      title="먼저 시작해 주세요"
      desc="누르면 가입 없이 바로 준비돼요."
      href="/start"
      cta="시작하기"
      className="need-start"
    />
  );
}
