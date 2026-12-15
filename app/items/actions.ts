"use server";
// S3. 자주 사는 물건 빼기·더하기 서버 코드예요 (docs/slices.md, D9: 추가·삭제만)
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type AddResult = "added" | "invalid" | "duplicate" | "error";

// 더하기: 앞뒤 빈칸을 지우고 1~30자인지 확인해서 저장해요. 새 물건은 맨 아래에 붙어요.
export async function addFrequentItem(name: string): Promise<AddResult> {
  // 화면에서 확인했어도, 이 코드는 주소로 직접 불릴 수 있어서 서버에서 다시 확인해요.
  const clean = typeof name === "string" ? name.trim() : "";
  if (clean.length < 1 || clean.length > 30) return "invalid";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "error";

  // 같은 이름이 이미 있으면 더하지 않아요 (2026-12-16). 앞뒤 빈칸은 이미 지웠어요.
  // 내 물건만 읽혀요 (RLS). 그래서 다른 사람 목록에 같은 이름이 있어도 상관없어요.
  const { data: same, error: findError } = await supabase
    .from("frequent_items")
    .select("id")
    .eq("name", clean)
    .limit(1);
  if (findError) return "error";
  if (same && same.length > 0) return "duplicate";

  // 내 이름으로만 들어가요 (RLS가 확인).
  const { error } = await supabase.from("frequent_items").insert({ owner_id: user.id, name: clean });
  if (error) return "error";

  refresh();
  return "added";
}

// 빼기: 그 물건을 지워요. 내 물건만 지워져요 (RLS가 확인).
export async function removeFrequentItem(itemId: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("frequent_items").delete().eq("id", itemId);
  refresh();
}
