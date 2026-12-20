// 목록 없을 때 카드·장보기 완료 바텀시트의 3D 그림 (2026-12-21, 오즈 사진을 바꿈)
// 광택 있는 클레이 느낌: 왼쪽 위에서 빛, 같은 색 밝은 톤 → 어두운 톤 그라데이션, 바닥에 흐린 그림자.
// 그림마다 그라데이션 id가 겹치지 않게 앞에 이름을 붙였어요. 화면에 같은 그림은 한 번만 나와요.

export type SceneKind = "memo" | "cart" | "basket";

export default function SceneArt({ kind }: { kind: SceneKind }) {
  return (
    <svg aria-hidden viewBox="0 0 96 96" width={96} height={96} className="size-24 shrink-0">
      {kind === "memo" && <Memo />}
      {kind === "cart" && <Cart />}
      {kind === "basket" && <Basket />}
    </svg>
  );
}

function Shadow({ id, cx = 48, rx = 28 }: { id: string; cx?: number; rx?: number }) {
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#001114" stopOpacity="0.22" />
          <stop offset="1" stopColor="#001114" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy="88" rx={rx} ry="5" fill={`url(#${id})`} />
    </>
  );
}

// 먼저 점검을 해 주세요: 체크 메모지 + 연필 (2026-12-21 시안 B)
function Memo() {
  return (
    <>
      <defs>
        <linearGradient id="mm-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8A9BFF" />
          <stop offset="0.55" stopColor="#536DFE" />
          <stop offset="1" stopColor="#3A50D6" />
        </linearGradient>
        <linearGradient id="mm-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCE0EB" />
        </linearGradient>
        <linearGradient id="mm-pencil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD66B" />
          <stop offset="1" stopColor="#E8A317" />
        </linearGradient>
      </defs>
      <Shadow id="mm-sh" cx={46} rx={28} />
      <rect x="20" y="14" width="52" height="68" rx="9" fill="#B7BED0" transform="rotate(-6 46 48)" />
      <g transform="rotate(-6 44 46)">
        <rect x="18" y="12" width="52" height="68" rx="9" fill="url(#mm-paper)" />
        <rect x="18" y="12" width="52" height="10" rx="5" fill="url(#mm-blue)" />
        <circle cx="28" cy="36" r="4.5" fill="url(#mm-blue)" />
        <path d="M25.8 36l1.6 1.6 3-3.2" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="36" y="34" width="24" height="4" rx="2" fill="#D3D8E5" />
        <circle cx="28" cy="50" r="4" fill="#fff" stroke="#C3C8D6" strokeWidth="1.6" />
        <rect x="36" y="48" width="18" height="4" rx="2" fill="#D3D8E5" />
        <circle cx="28" cy="64" r="4" fill="#fff" stroke="#C3C8D6" strokeWidth="1.6" />
        <rect x="36" y="62" width="22" height="4" rx="2" fill="#D3D8E5" />
      </g>
      <g transform="rotate(35 70 56)">
        <rect x="65" y="26" width="11" height="44" rx="3" fill="url(#mm-pencil)" />
        <rect x="65" y="22" width="11" height="7" rx="3" fill="#FF8A7A" />
        <path d="M65 70h11l-5.5 10Z" fill="#F3D9B1" />
        <path d="M68.8 77h3.4l-1.7 3Z" fill="#454B5C" />
      </g>
    </>
  );
}

// 수고했어요: 물건이 가득 든 카트 + 초록 체크 배지 (2026-12-21 시안 A)
function Cart() {
  return (
    <>
      <defs>
        <linearGradient id="ct-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8A9BFF" />
          <stop offset="0.55" stopColor="#536DFE" />
          <stop offset="1" stopColor="#3A50D6" />
        </linearGradient>
        <linearGradient id="ct-leaf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7FD99A" />
          <stop offset="1" stopColor="#2E9E5B" />
        </linearGradient>
        <linearGradient id="ct-milk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DCE0EB" />
        </linearGradient>
        <linearGradient id="ct-bread" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6C67A" />
          <stop offset="1" stopColor="#D08A35" />
        </linearGradient>
        <linearGradient id="ct-apple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8A7A" />
          <stop offset="1" stopColor="#D43C2C" />
        </linearGradient>
        <linearGradient id="ct-ok" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4CC88A" />
          <stop offset="1" stopColor="#0F7A55" />
        </linearGradient>
      </defs>
      <Shadow id="ct-sh" cx={46} rx={30} />
      {/* 카트 안 물건 (카트보다 먼저 그려서 뒤에) */}
      <rect x="34" y="16" width="7" height="26" rx="3.5" fill="url(#ct-leaf)" transform="rotate(-12 37 29)" />
      <rect x="44" y="20" width="12" height="22" rx="3" fill="url(#ct-milk)" />
      <rect x="56" y="18" width="10" height="26" rx="5" fill="url(#ct-bread)" transform="rotate(16 61 31)" />
      <circle cx="30" cy="38" r="6" fill="url(#ct-apple)" />
      {/* 손잡이 · 몸통 · 바퀴 */}
      <path d="M8 22h8l6 40h46" fill="none" stroke="#2F43B8" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 34h58l-6 24H22Z" fill="#2F43B8" />
      <path d="M16 32h58l-6 24H20Z" fill="url(#ct-blue)" />
      <path d="M30 36v16M42 36v16M54 36v16M66 36v12" stroke="#2F43B8" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
      <circle cx="28" cy="74" r="6" fill="#454B5C" />
      <circle cx="28" cy="74" r="2.5" fill="#A1A6B3" />
      <circle cx="62" cy="74" r="6" fill="#454B5C" />
      <circle cx="62" cy="74" r="2.5" fill="#A1A6B3" />
      {/* 다 담았어요 배지 */}
      <circle cx="78" cy="22" r="11" fill="#0B5E41" />
      <circle cx="77" cy="21" r="11" fill="url(#ct-ok)" />
      <path d="M72 21.5l3.6 3.6 6.4-7.2" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

// 장보기 완료 확인: 덜 찬 장바구니 + 바구니 밖 물건 하나 (아직 안 담은 물건)
function Basket() {
  return (
    <>
      <defs>
        <linearGradient id="bk-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8A9BFF" />
          <stop offset="0.55" stopColor="#536DFE" />
          <stop offset="1" stopColor="#3A50D6" />
        </linearGradient>
        <linearGradient id="bk-apple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF8A7A" />
          <stop offset="1" stopColor="#D43C2C" />
        </linearGradient>
        <linearGradient id="bk-egg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF6E8" />
          <stop offset="1" stopColor="#E8CFAE" />
        </linearGradient>
        <linearGradient id="bk-milk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D9DEEA" />
        </linearGradient>
      </defs>
      <Shadow id="bk-sh" cx={44} rx={32} />
      {/* 손잡이 */}
      <path d="M22 44c0-16 9-24 22-24s22 8 22 24" fill="none" stroke="#2F43B8" strokeWidth="4.5" strokeLinecap="round" />
      {/* 바구니 안 물건 하나 (덜 찼어요) */}
      <circle cx="36" cy="42" r="8" fill="url(#bk-apple)" />
      <path d="M36 34c0-3 1-4 3-5" stroke="#6B4A2B" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <ellipse cx="33" cy="39" rx="2.5" ry="1.6" fill="#fff" opacity="0.5" />
      {/* 바구니 (옆면 두께 → 앞면) */}
      <path d="M12 46h66l-7 34a6 6 0 0 1-6 5H25a6 6 0 0 1-6-5Z" fill="#2F43B8" />
      <path d="M10 44h66l-7 34a6 6 0 0 1-6 5H23a6 6 0 0 1-6-5Z" fill="url(#bk-body)" />
      <rect x="8" y="41" width="70" height="8" rx="4" fill="#6F84FF" />
      <path d="M13 43h60" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      {/* 바구니 구멍 */}
      {[30, 43, 56].map((x) => (
        <rect key={x} x={x - 2.5} y="55" width="5" height="18" rx="2.5" fill="#2F43B8" opacity="0.55" />
      ))}
      {/* 바구니 밖에 남은 물건: 우유와 달걀 */}
      <rect x="77" y="58" width="13" height="27" rx="3" fill="url(#bk-milk)" />
      <path d="M77 62l6.5-5 6.5 5" fill="#E9ECF5" stroke="#C3C8D6" strokeWidth="1" />
      <rect x="79.5" y="68" width="8" height="6" rx="1.5" fill="#536DFE" opacity="0.85" />
      <ellipse cx="72" cy="81" rx="5" ry="6" fill="url(#bk-egg)" />
    </>
  );
}
