"use server";
// S6. "가족에게 묻기"를 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
import { createClient } from "@/lib/supabase/server";

export async function markShared(tripId: string): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { ok: false };

  // 내 진행 중 장보기의 shared_at이 비어 있을 때만 지금 시각을 적어요 (DB 함수가 확인).
  const { error } = await supabase.rpc("mark_trip_shared", { trip_id: tripId });
  return { ok: !error };
}
