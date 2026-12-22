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

// 링크를 공유할 때 보이는 제목 · 설명 · 미리보기 이미지 (2026-12-22, 미리보기 이미지는 app/opengraph-image.tsx)
const TITLE = "챙겨와 · 장보기 직전 1분 점검";
const DESCRIPTION = "떨어진 물건을 고르고, 가족에게 묻고, 한 목록으로 장을 봐요. 가입 없이 바로 써요.";

export const metadata: Metadata = {
  metadataBase: new URL("https://huddling-mvp-slices.vercel.app"),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    siteName: "챙겨와",
    locale: "ko_KR",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${suit.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* 헤더는 위에 고정돼요 (2026-12-20). 스크롤해도 지금 화면 이름이 보여요.
            2026-12-22: 랜딩(data-landing)에서는 PC 폭에 맞춰 넓어져요. */}
        {/* 높이 48px, 아래 선 없음 (2026-12-22 사용자 요청) */}
        <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur-sm">
          <div className="mx-auto flex h-12 w-full max-w-md items-center px-5 [body:has([data-landing])_&]:max-w-5xl">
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
