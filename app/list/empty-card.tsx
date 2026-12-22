import Link from "next/link";
import SceneArt, { type SceneKind } from "./scene-art";

// 2026-12-21 간격: 위·아래 40px, 그림→제목 20px, 제목→설명 8px, 설명→버튼 24px, 버튼 폭은 글자 길이만큼
// (같은 날 사용자 요청: 빈 장보기 목록 카드와 같은 간격으로 같은 유형 모두 통일. 전: 설명→버튼 40px · 아래 32px · 버튼 카드 가득)
// 목록이 없을 때 카드 (2026-12-21 무드보드 바텀시트 구성): 3D 그림 96px · 굵은 제목 · 회색 설명 · 버튼
// 2026-12-22 사용자 요청 "버튼 통일": 그림 카드 버튼은 모두 테두리 버튼(btn-secondary, 48px). primary는 이제 아무 곳도 안 써요.
// 2026-12-22 사용자 요청: 그림 안내만 있는 화면은 흰 바탕 + 세로 가운데 (full-scene, app/globals.css).
// inCard: 다른 내용 사이에 끼는 빈 목록만 흰 카드 그대로 둬요 (자주 사는 물건 화면).
export default function EmptyCard({ art, title, desc, href, cta, primary, inCard = false }: { art: SceneKind; title: string; desc: string; href?: string; cta?: string; primary?: boolean; inCard?: boolean }) {
  return (
    <div className={`panel ${inCard ? "" : "full-scene"} flex flex-col items-center gap-3 py-10 text-center`}>
      <div className="mb-2">
        <SceneArt kind={art} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xl font-bold">{title}</p>
        <p className="text-base break-keep text-balance text-ink-2">{desc}</p>
      </div>
      {/* 버튼이 있어도 없어도 위아래 여백은 40px로 같아요 */}
      {href && cta && (
      <Link href={href} className={`${primary ? "btn-primary" : "btn-secondary"} mt-3 min-h-12 w-auto`}>
        {cta}
      </Link>
      )}
    </div>
  );
}
