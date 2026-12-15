-- S9. 장보는 사람이 목록에 가끔 사는 물건을 직접 적는다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
-- 새 표는 없어요. trip_items에 source = 'manual'로 넣어요 (D11).
-- RLS는 켜 둔 그대로예요. 물건 넣기 정책만 더 좁혀요.

-- 1. 물건 넣기 정책을 다시 만들어요.
--    전: "내 장보기"면 끝난 장보기에도, 넣은 곳(source)을 아무거나 적어 넣을 수 있었어요.
--    후: - 진행 중(open)인 내 장보기에만 넣어요.
--        - 넣은 곳은 scan(점검, S5) 또는 manual(직접, S9)만 돼요.
--        - family(가족)는 가족 링크 함수 add_family_item(S7)으로만 들어와요.
drop policy if exists "trip_items_insert_own" on public.trip_items;

create policy "trip_items_insert_own"
  on public.trip_items for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and source in ('scan', 'manual')
    and exists (
      select 1 from public.shopping_trips t
      where t.id = trip_id
        and t.owner_id = (select auth.uid())
        and t.status = 'open'
    )
  );

-- 2. 데이터 통로(Data API)가 바뀐 정책을 바로 알아보게 해요
notify pgrst, 'reload schema';
