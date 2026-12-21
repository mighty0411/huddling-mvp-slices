"use client";
// 자주 사는 물건에서 더하고 돌아왔을 때 잠깐 뜨는 토스트 (2026-12-21).
// 물건 뺄 때 토스트와 같은 자리·모양. 2.5초 뒤 사라지고, 새로고침해도 다시 뜨지 않게 주소의 ?added=… 를 지워요.
import { useEffect, useState } from "react";

export default function AddedToast({ message }: { message: string }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
    const t = setTimeout(() => setShow(false), 2500);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <p
      role="status"
      className="fixed inset-x-4 bottom-[calc(8.75rem+max(0.5rem,env(safe-area-inset-bottom)))] z-30 mx-auto max-w-md rounded-xl bg-ink/90 px-4 py-3 text-[0.9375rem] text-paper"
    >
      {message}
    </p>
  );
}
