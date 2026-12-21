// 링크를 공유할 때 보이는 미리보기 이미지 (2026-12-22, 1200×630)
// - 카톡·문자 등에 주소를 붙여 넣으면 이 그림이 떠요. 만들 때 한 번 그려서 저장해요(정적).
// - 앱 폴더 맨 위에 있어서 모든 주소(가족 링크 /f/... 포함)가 같은 그림을 써요.
// - 색·글꼴은 docs/design.md 토큰: 흰 바탕, 잉크 글자, 주색은 '고른 것' 체크에만.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "챙겨와 · 장보기 직전 1분 점검";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "node_modules/@sun-typeface/suit/fonts/static/ttf");

export default async function Image() {
  const [bold, semibold] = await Promise.all([
    readFile(join(fontDir, "SUIT-Bold.ttf")),
    readFile(join(fontDir, "SUIT-SemiBold.ttf")),
  ]);

  const rows = [
    { name: "계란", tag: "나", done: true },
    { name: "대파", tag: "나", done: false },
    { name: "참기름", tag: "가족", done: false },
  ];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FFFFFF", padding: 80, fontFamily: "SUIT", color: "#001114" }}>
        {/* 왼쪽: 이름과 설명 */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", flex: 1, gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 24, height: 24, borderRadius: 999, background: "#536DFE" }} />
            <div style={{ fontSize: 44, fontWeight: 700 }}>챙겨와</div>
          </div>
          <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 }}>장보기 직전 1분 점검</div>
          <div style={{ fontSize: 32, fontWeight: 600, color: "#454B5C", lineHeight: 1.4 }}>
            떨어진 물건을 고르고, 가족에게 묻고, 한 목록으로 장을 봐요.
          </div>
        </div>
        {/* 오른쪽: 장보기 목록 카드 (회색 면 위 흰 줄) */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", marginLeft: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 340, padding: 16, borderRadius: 24, background: "#F4F5F9", gap: 8 }}>
            {rows.map((r) => (
              <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 16, height: 72, padding: "0 20px", borderRadius: 16, background: "#FFFFFF" }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: r.done ? "#536DFE" : "#FFFFFF",
                    border: r.done ? "3px solid #536DFE" : "3px solid #DCDFE8",
                  }}
                >
                  {r.done && (
                    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 8.5l3.2 3.2L13 4.8" />
                    </svg>
                  )}
                </div>
                <div
                  style={{
                    flex: 1,
                    fontSize: 30,
                    fontWeight: 600,
                    color: r.done ? "#6B7080" : "#001114",
                    textDecoration: r.done ? "line-through" : "none",
                  }}
                >
                  {r.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 20,
                    fontWeight: 600,
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: r.tag === "가족" ? "#E8ECFF" : "#F4F5F9",
                    color: r.tag === "가족" ? "#001114" : "#454B5C",
                  }}
                >
                  {r.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "SUIT", data: bold, style: "normal", weight: 700 },
        { name: "SUIT", data: semibold, style: "normal", weight: 600 },
      ],
    },
  );
}
