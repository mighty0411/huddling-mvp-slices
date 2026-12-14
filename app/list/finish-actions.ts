"use server";
// S10. "장보기 완료"를 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FinishState = { error: string } | null;

export async function finishTrip(tripId: string): Promise<FinishState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { error: "먼저 처음 화면에서 시작해 주세요." };

  // 내 진행 중 장보기만 끝내요 (DB 함수가 확인). 기록은 지우지 않아요.
  const { error } = await supabase.rpc("finish_trip", { trip_id: tripId });
  if (error) return { error: "끝내지 못했어요. 다시 눌러 주세요." };

  // 이미 끝난 장보기여도(두 번 누름) 같은 "수고했어요" 화면으로 보내요.
  redirect("/list?done=1");
}
