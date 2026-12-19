"use server";
// S11. 장보기 목록에서 물건 빼기 / 되돌리기 (docs/slices.md)
// 지우지 않고 removed 표시만 바꿔요. 그래서 되돌리기가 가족 표시·체크까지 그대로 살려요.
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setRemoved(itemId: string, removed: boolean): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { ok: false };

  // 내 진행 중 장보기의 물건만 바뀌어요 (RLS가 확인). 바뀐 줄이 없으면 실패로 봐요.
  const { data, error } = await supabase
    .from("trip_items")
    .update({ removed })
    .eq("id", itemId)
    .select("id");

  if (error || !data || data.length !== 1) return { ok: false };

  refresh();
  return { ok: true };
}
