"use server";
// S7. 가족이 "더하기"를 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
// 가족은 로그인하지 않아요. DB 함수 add_family_item 하나로만 물건을 넣어요.
import { createClient } from "@/lib/supabase/server";

export type AddResult = "added" | "missing" | "closed" | "invalid" | "full" | "error";

export async function addFamilyItem(token: string, name: string): Promise<AddResult> {
  const clean = name.trim();
  if (clean.length < 1 || clean.length > 30) return "invalid";

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_family_item", { token, name: clean });
  if (error) return "error";
  return data as AddResult;
}
