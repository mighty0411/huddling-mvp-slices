"use client";
// 예상 못 한 오류 때 보여 주는 카드 (2026-12-21). app/error.tsx와 app/global-error.tsx가 같이 써요.
// 모양은 장보기 목록의 그림 카드(app/list/empty-card.tsx)와 같아요. 2026-12-22 사용자 요청: 버튼은 그림 카드 모두 테두리 버튼(btn-secondary)으로 통일. 버튼은 링크가 아니라 '다시 시도'(retry)라 따로 만들었어요.
import SceneArt from "./list/scene-art";

export default function ErrorCard({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="panel full-scene flex flex-col items-center gap-3 py-10 text-center">
      <div className="mb-2">
        <SceneArt kind="memo" />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xl font-bold">잠깐 문제가 생겼어요</p>
        <p className="text-base break-keep text-balance text-ink-2">다시 시도해도 안 되면 잠시 뒤에 다시 열어 주세요.</p>
      </div>
      <button type="button" onClick={() => retry()} className="btn-secondary mt-3 min-h-12 w-auto">
        다시 시도
      </button>
    </div>
  );
}
