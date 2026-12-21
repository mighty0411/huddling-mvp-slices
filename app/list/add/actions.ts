"use server";
// 장보기 중에 '자주 사는 물건에서 고르기' (2026-12-20, docs/slices.md S9 더함)
// 고른 물건을 진행 중인 장보기에 source = scan('나')으로 더해요. 새 장보기·새 가족 링크는 만들지 않아요 (D6).
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AddState = { error: string } | null;

export async function addFromFrequent(_prev: AddState, formData: FormData): Promise<AddState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // 이 코드는 주소로 직접 불릴 수도 있어서, 로그인했는지 꼭 확인해요.
  if (!user) return { error: "먼저 처음 화면에서 시작해 주세요." };

  const ids = formData.getAll("item").map(String).slice(0, 100);
  if (ids.length === 0) return { error: "더할 물건을 골라 주세요." };

  // 이름은 화면에서 받지 않고 내 자주 사는 물건에서 가져와요 (RLS: 내 것만 보여요).
  const [{ data: frequent, error: fErr }, { data: trips, error: tErr }] = await Promise.all([
    supabase.from("frequent_items").select("id, name").in("id", ids).order("created_at").order("id"),
    supabase
      .from("shopping_trips")
      .select("id, trip_items(name, removed)")
      .eq("status", "open")
      .limit(1),
  ]);
  if (fErr || tErr || !frequent || !trips) return { error: "더하지 못했어요. 다시 눌러 주세요." };

  const trip = trips[0];
  if (!trip) redirect("/list");

  // 이미 목록에 있는 물건은 다시 넣지 않아요 (버튼을 두 번 눌러도 한 번만).
  const already = new Set(
    (trip.trip_items as { name: string; removed: boolean }[]).filter((i) => !i.removed).map((i) => i.name),
  );
  const rows = frequent
    .filter((f) => !already.has(f.name))
    .map((f) => ({ trip_id: trip.id, owner_id: user.id, name: f.name, source: "scan" as const }));

  if (rows.length > 0) {
    // 진행 중인 '내 장보기'에만 들어가요 (RLS가 확인: s9_manual_items.sql).
    const { error } = await supabase.from("trip_items").insert(rows);
    if (error) return { error: "더하지 못했어요. 다시 눌러 주세요." };
  }

  // at: 더할 때마다 새 토스트가 뜨게 하는 표시 (같은 개수를 두 번 더해도 다시 떠요)
  redirect(`/list?added=${rows.length}&at=${Date.now()}`);
}
