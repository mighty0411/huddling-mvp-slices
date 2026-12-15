"use server";
// S9. 장보는 사람이 "적기"를 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
// 이번 장보기 목록에만 source = manual로 넣어요. 자주 사는 물건(frequent_items)에는 넣지 않아요 (D11).
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ManualResult = "added" | "invalid" | "error";

export async function addManualItem(tripId: string, name: string): Promise<ManualResult> {
  // 화면에서 확인했어도, 이 코드는 주소로 직접 불릴 수 있어서 서버에서 다시 확인해요.
  const clean = typeof name === "string" ? name.trim() : "";
  if (clean.length < 1 || clean.length > 30) return "invalid";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "error";

  // 진행 중인 "내 장보기"에만 들어가요 (RLS가 확인: supabase/migrations/..._s9_manual_items.sql).
  const { error } = await supabase
    .from("trip_items")
    .insert({ trip_id: tripId, owner_id: user.id, name: clean, source: "manual" });
  if (error) return "error";

  // 목록을 서버 기록과 맞춰요. 새 물건이 맨 아래에 보여요.
  refresh();
  return "added";
}
