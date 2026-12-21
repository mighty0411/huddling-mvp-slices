// 처음 시작하는 사람이 [시작하기]를 누른 뒤, 계정을 준비하는 동안 잠깐 보이는 화면 (2026-12-22 사용자 요청).
// 새 주소는 없어요. /start에서 준비가 끝나면 바로 점검 화면(/check)으로 가요.
// 화면 전체(헤더 위까지)를 랜딩 첫 화면과 같은 연한 주색(brand-soft)으로 덮고, 가운데에 로고와 고양이를 둬요.
// 고양이·로고는 랜딩과 같은 그림(public/hero-character.webp, public/logo.png)을 원본 그대로 써요(unoptimized, 늘리거나 압축하지 않음).
import Image from "next/image";

export default function Splash() {
  return (
    <div
      role="status"
      aria-label="챙겨와를 준비하고 있어요"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-brand-soft px-5"
    >
      <Image src="/logo.png" alt="챙겨와" width={349} height={120} priority unoptimized className="h-14 w-auto" />
      <Image
        src="/hero-character.webp"
        alt=""
        aria-hidden
        width={618}
        height={749}
        priority
        unoptimized
        className="h-[17.5rem] w-auto"
      />
    </div>
  );
}
