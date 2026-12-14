"use server";
// S5. "점검 완료"를 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CheckState = { error: string } | null;

export async function completeCheck(
  _prev: CheckState,
  formData: FormData,
): Promise<CheckState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { error: "먼저 처음 화면에서 시작해 주세요." };

  const ids = formData.getAll("item").map(String);

  // 장보기 만들기 + 고른 물건 넣기를 DB 함수 하나로 한 번에 해요.
  const { error } = await supabase.rpc("complete_check", { item_ids: ids });

  // 23505 = "한 사람당 open 장보기는 하나만" 규칙에 걸림 (예: 버튼을 두 번 누름).
  // 이미 점검한 장보기가 있으니 목록으로 보내요.
  if (error && error.code !== "23505") {
    return { error: "저장하지 못했어요. 다시 눌러 주세요." };
  }

  redirect("/list");
}
