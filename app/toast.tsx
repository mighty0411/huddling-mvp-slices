"use client";
// 결과 알림 토스트 (design.md 컴포넌트 '토스트'): 잉크 90% 바탕 · 흰 글자 15px · 12px 모서리 · 2.5초 뒤 사라짐.
// 다시 띄우려면 부르는 쪽에서 key를 바꿔요. 위치(bottom)는 화면마다 달라서 받아요:
// 하단 탭 있는 화면 = 탭 위, 가족 화면(탭 없음) = 화면 맨 아래.
import { useEffect, useState } from "react";

export default function Toast({ message, bottom }: { message: string; bottom: "tabs" | "screen" }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 2500);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  const pos = bottom === "tabs" ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom))]" : "bottom-[max(1rem,env(safe-area-inset-bottom))]";
  return (
    <p role="status" className={`fixed inset-x-4 ${pos} z-30 mx-auto max-w-md rounded-xl bg-ink/90 px-4 py-3 text-[0.9375rem] text-paper`}>
      {message}
    </p>
  );
}
