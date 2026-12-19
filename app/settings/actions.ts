"use server";
// S4. "저장"을 누르면 서버에서 돌아가는 코드예요 (docs/slices.md)
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addDaysYmd, isYmd, todayInSeoul, weekdayOf } from "./schedule";

export type SaveState = { ok: true } | { error: string } | null;

export async function saveSettings(_prev: SaveState, formData: FormData): Promise<SaveState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { error: "먼저 처음 화면에서 시작해 주세요." };

  // 첫 장보기 날짜("2026-12-26")와 집에서 나가는 시각("14:30")을 받아요. 요일은 날짜에서 계산해요 (화면을 믿지 않아요).
  const startDate = String(formData.get("start_date") ?? "");
  const shopTime = String(formData.get("shop_time") ?? "");
  if (!isYmd(startDate)) {
    return { error: "장보는 날을 골라 주세요." };
  }
  const today = todayInSeoul();
  if (startDate < today || startDate > addDaysYmd(today, 366)) {
    return { error: "오늘부터 1년 안의 날을 골라 주세요." };
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(shopTime)) {
    return { error: "나가는 시간을 골라 주세요." };
  }
  const weekday = weekdayOf(startDate);

  // 한 사람당 한 줄: 처음이면 넣고, 있으면 고쳐요. 내 줄만 RLS가 허락해요.
  const { error } = await supabase.from("shopper_settings").upsert(
    { owner_id: user.id, weekday, shop_time: shopTime, start_date: startDate, updated_at: new Date().toISOString() },
    { onConflict: "owner_id" },
  );
  if (error) return { error: "저장하지 못했어요. 다시 눌러 주세요." };

  refresh();
  return { ok: true };
}
