// 화면(브라우저)에서 Supabase를 쓸 때 부르는 파일이에요.
// 맨 위에 "use client"가 있는 컴포넌트에서 이렇게 써요:
//   const supabase = createClient();
// 주소와 키는 .env.local에서 읽어요. 코드에 직접 적지 않아요.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
