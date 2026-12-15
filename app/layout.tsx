import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// 글꼴: SUIT Variable (SIL 오픈 폰트 라이선스, 무료)
// 바깥 서버(CDN)에서 받지 않고, 설치한 패키지 파일을 우리 사이트에서 직접 보내요.
const suit = localFont({
  src: "../node_modules/@sun-typeface/suit/fonts/variable/woff2/SUIT-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-suit",
  fallback: ["-apple-system", "BlinkMacSystemFont", "Apple SD Gothic Neo", "Noto Sans KR", "sans-serif"],
});

export const metadata: Metadata = {
  title: "장보기 직전 1분 점검",
  description: "떨어진 물건을 훑고, 가족에게 묻고, 한 목록으로 장을 봐요.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${suit.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="border-b border-line">
          <div className="mx-auto flex h-13 w-full max-w-md items-center gap-2 px-5">
            <span aria-hidden className="size-3 rounded-full bg-cyan ring-1 ring-ink/80" />
            <span className="text-[0.9375rem] font-bold tracking-[-0.02em]">장보기 직전 1분 점검</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
