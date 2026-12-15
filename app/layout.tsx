import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "장보기 직전 1분 점검",
  description: "떨어진 물건을 훑고, 가족에게 묻고, 한 목록으로 장을 봐요.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        {/* 글꼴: SUIT Variable (SIL 오픈 폰트 라이선스, 무료) */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css"
        />
      </head>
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
