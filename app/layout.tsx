import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import "./globals.css";
import BottomTabs from "./bottom-tabs";
import PageHeader, { Brand } from "./page-header";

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
  title: "챙겨와 · 장보기 직전 1분 점검",
  description: "떨어진 물건을 훑고, 가족에게 묻고, 한 목록으로 장을 봐요.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${suit.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* 헤더는 위에 고정돼요 (2026-12-20). 스크롤해도 지금 화면 이름이 보여요. */}
        <header className="sticky top-0 z-20 border-b border-line bg-paper/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 w-full max-w-md items-center px-5">
            {/* 지금 화면 이름을 보여 줘요. 주소를 읽어야 해서 Suspense로 감싸요 (Cache Components 규칙). */}
            <Suspense fallback={<Brand />}>
              <PageHeader />
            </Suspense>
          </div>
        </header>
        {children}
        {/* 하단 탭은 지금 주소를 읽어요. 가족 링크(/f/[token])처럼 주소가 바뀌는 화면 때문에 Suspense로 감싸요 (Cache Components 규칙). */}
        <Suspense fallback={null}>
          <BottomTabs />
        </Suspense>
      </body>
    </html>
  );
}
