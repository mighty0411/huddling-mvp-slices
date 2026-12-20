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
// 2026-12-20: 지운 물건(id·이름·만든 시각)을 돌려줘요. 화면이 3초 동안 기억했다가 '취소'를 누르면 그대로 다시 넣어요.
export type RemovedItem = { id: string; name: string; created_at: string };

export async function removeFrequentItem(
  itemId: string,
): Promise<{ ok: true; item: RemovedItem } | { ok: false }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { data, error } = await supabase
    .from("frequent_items")
    .delete()
    .eq("id", itemId)
    .select("id, name, created_at");
  if (error || !data || data.length !== 1) return { ok: false };

  refresh();
  return { ok: true, item: data[0] as RemovedItem };
}

// 빼기 취소 (2026-12-20): 지운 물건을 같은 id·이름·만든 시각으로 다시 넣어요.
// 목록은 만든 시각 순서라서 원래 자리로 돌아와요. DB 변경 없이, 지금 '내 이름으로만 넣기' 규칙(RLS) 그대로예요.
export async function restoreFrequentItem(
  item: RemovedItem,
): Promise<"restored" | "duplicate" | "error"> {
  // 이 코드는 주소로 직접 불릴 수 있어서 받은 값을 다시 확인해요.
  const name = typeof item?.name === "string" ? item.name.trim() : "";
  const id = typeof item?.id === "string" ? item.id : "";
  const createdAt = typeof item?.created_at === "string" ? item.created_at : "";
  if (name.length < 1 || name.length > 30) return "error";
  if (!/^[0-9a-f-]{36}$/i.test(id) || Number.isNaN(Date.parse(createdAt))) return "error";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "error";

  // 그 사이 같은 이름을 다시 더했으면 넣지 않아요 (더하기와 같은 규칙).
  const { data: same, error: findError } = await supabase
    .from("frequent_items")
    .select("id")
    .eq("name", name)
    .limit(1);
  if (findError) return "error";
  if (same && same.length > 0) return "duplicate";

  const { error } = await supabase
    .from("frequent_items")
    .insert({ id, owner_id: user.id, name, created_at: createdAt });
  if (error) return "error";

  refresh();
  return "restored";
}
