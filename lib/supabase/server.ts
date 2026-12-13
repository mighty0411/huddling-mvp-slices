// 서버(페이지를 만드는 쪽, Server Action, Route Handler)에서 Supabase를 쓸 때 부르는 파일이에요.
// 이렇게 써요:
//   const supabase = await createClient();
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

export async function createClient() {
  // 로그인 정보는 실제 요청이 왔을 때만 알 수 있어요.
  // Supabase 코드가 미리 화면을 만드는 중에 돌지 않게 여기서 기다려요 (Cache Components 규칙).
  await connection();

  // 이 버전의 Next.js에서는 cookies()에 await를 붙여야 해요.
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 페이지(서버 컴포넌트)에서는 쿠키를 쓸 수 없어서 여기로 와요.
            // 로그인 쿠키는 proxy.ts가 새로 고치니까 괜찮아요.
          }
        },
      },
    },
  );
}
