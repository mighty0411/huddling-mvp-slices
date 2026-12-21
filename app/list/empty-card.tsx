import Link from "next/link";
import SceneArt, { type SceneKind } from "./scene-art";

// 2026-12-21 간격: 위 40px, 그림→제목 20px, 제목→설명 8px, 설명→버튼 40px
// 목록이 없을 때 카드 (2026-12-21 무드보드 바텀시트 구성): 3D 그림 96px · 굵은 제목 · 회색 설명 · 버튼
export default function EmptyCard({ art, title, desc, href, cta, primary }: { art: SceneKind; title: string; desc: string; href?: string; cta?: string; primary?: boolean }) {
  return (
    <div className={`panel flex flex-col items-center gap-3 pt-10 text-center ${href && cta ? "pb-8" : "pb-10"}`}>
      <div className="mb-2">
        <SceneArt kind={art} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xl font-bold">{title}</p>
        <p className="text-base break-keep text-balance text-ink-2">{desc}</p>
      </div>
      {/* 버튼이 없는 카드(가족 링크의 닫힌·없는 링크)는 아래 여백만 같게 둬요 */}
      {href && cta && (
      <Link href={href} className={`${primary ? "btn-primary" : "btn-secondary"} mt-7 min-h-12 w-full`}>
        {cta}
      </Link>
      )}
    </div>
  );
}
