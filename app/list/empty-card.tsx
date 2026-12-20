import Link from "next/link";

// 목록이 없을 때 카드 (2026-12-21 무드보드 바텀시트 구성): 오즈 그림 96px · 굵은 제목 · 회색 설명 · 버튼
export default function EmptyCard({ img, title, desc, href, cta, primary }: { img: string; title: string; desc: string; href: string; cta: string; primary: boolean }) {
  return (
    <div className="panel flex flex-col items-center gap-3 py-8 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- 작은 그림 하나라 next/image 없이 써요 */}
      <img src={img} alt="" width={96} height={96} className="size-24 rounded-full" />
      <div className="flex flex-col gap-1">
        <p className="text-xl font-bold">{title}</p>
        <p className="text-base text-ink-2">{desc}</p>
      </div>
      <Link href={href} className={`${primary ? "btn-primary" : "btn-secondary"} mt-2 min-h-12 w-full`}>
        {cta}
      </Link>
    </div>
  );
}
