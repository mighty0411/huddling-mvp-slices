"use client";

// S1. 로그인 정보가 없을 때 익명 로그인을 해요 (decisions.md D1).
// 가입 화면은 없어요. 이 브라우저가 곧 계정이에요.
// 이 컴포넌트는 홈(/)에서만 써요. 가족 링크(/f/...)에서는 쓰지 않아요.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function StartSession() {
  const router = useRouter();
  const [status, setStatus] = useState<"starting" | "error">("starting");
  const started = useRef(false);

  const start = useCallback(async () => {
    setStatus("starting");
    const supabase = createClient();

    // 이미 로그인돼 있으면 새 계정을 만들지 않아요.
    const { data: existing } = await supabase.auth.getSession();
    if (!existing.session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) {
        console.error("익명 로그인 실패:", error.message);
        setStatus("error");
        return;
      }
    }

    // 로그인이 끝나면 바로 점검 화면으로 가요 (2026-12-20). 뒤로 가기로 이 화면에 돌아오지 않게 replace.
    router.replace("/check");
  }, [router]);

  useEffect(() => {
    // 개발 모드에서 두 번 실행되어 계정이 2개 생기지 않게 막아요.
    if (started.current) return;
    started.current = true;
    start();
  }, [start]);

  if (status === "error") {
    return (
      <div className="panel w-full text-center">
        <p className="msg-error">다시 시도해 주세요</p>
        <button
          type="button"
          onClick={start}
          className="btn-primary"
        >
          다시 시도
        </button>
      </div>
    );
  }

  return <p className="loading text-center">준비하고 있어요…</p>;
}
