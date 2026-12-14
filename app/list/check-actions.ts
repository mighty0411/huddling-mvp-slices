"use server";
// S8. 체크 칸을 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setChecked(itemId: string, checked: boolean): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { ok: false };

  // 내 진행 중 장보기의 물건만 바뀌어요 (RLS가 확인). 바뀐 줄이 없으면 실패로 봐요.
  const { data, error } = await supabase
    .from("trip_items")
    .update({ checked })
    .eq("id", itemId)
    .select("id");

  if (error || !data || data.length !== 1) return { ok: false };

  // 화면을 서버 기록과 맞춰요.
  refresh();
  return { ok: true };
}
