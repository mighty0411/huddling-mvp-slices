// 요청이 올 때마다 Supabase 로그인 쿠키를 새로 고쳐요.
// 여기서는 계정을 "새로 만들지" 않아요. 익명 로그인은 홈 화면(/)에서만 해요.
// 그래서 가족 링크(/f/...)를 열어도 계정이 생기지 않아요 (decisions.md D1, slices.md S1).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // 이 호출이 만료된 로그인 정보를 새로 고쳐요. 지우지 마세요.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    // 이미지, 글꼴 같은 정적 파일에는 돌리지 않아요.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
