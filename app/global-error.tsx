"use client";
// 맨 바깥 틀(app/layout.tsx)에서 오류가 났을 때만 쓰여요 (2026-12-21). 아주 드물어요.
// 이때는 원래 틀이 없어서 html·body와 스타일을 여기서 직접 넣어요 (Next.js 규칙). 헤더·하단 탭은 없어요.
import { useEffect } from "react";
import "./globals.css";
import ErrorCard from "./error-card";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="ko" className="h-full">
      <body className="flex min-h-full flex-col">
        <title>챙겨와 · 장보기 직전 1분 점검</title>
        <main className="page">
          <ErrorCard retry={retry} />
        </main>
      </body>
    </html>
  );
}
