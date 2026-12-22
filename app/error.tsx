"use client"; // 오류 화면은 화면(클라이언트) 컴포넌트여야 해요 (Next.js 규칙)
// 예상 못 한 오류가 나면 Next.js 기본 영어 화면 대신 이 화면이 나와요 (2026-12-21).
// DB를 못 읽은 경우는 화면마다 '불러오지 못했어요'(app/load-error.tsx)가 따로 맡아요.
// 헤더와 하단 탭은 그대로 보여요. 오류 내용은 사용자에게 보여 주지 않고 개발자 도구 콘솔에만 남겨요.
import { useEffect } from "react";
import ErrorCard from "./error-card";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="page page-tinted">
      <ErrorCard retry={retry} />
    </main>
  );
}
