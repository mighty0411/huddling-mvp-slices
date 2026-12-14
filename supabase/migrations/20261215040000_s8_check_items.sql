-- S8. 장보는 사람이 합쳐진 목록을 보며 사고 체크한다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
-- 새 표는 없어요. trip_items.checked(S5에서 만든 칸)만 켜고 끌 수 있게 해요.

-- 1. 고치기 권한은 "checked 칸 하나"만 줘요. 이름·넣은 곳(source)은 못 바꿔요.
--    로그인 안 한 사람(가족)은 아예 고칠 수 없어요.
revoke update on public.trip_items from anon, authenticated;
grant update (checked) on public.trip_items to authenticated;

-- 2. RLS: 내 물건이고, 진행 중(open)인 내 장보기 안에 있을 때만 체크할 수 있어요.
--    가족이 넣은 물건도 owner_id가 장보는 사람이라 체크할 수 있어요.
create policy "trip_items_update_own_open"
  on public.trip_items for update
  to authenticated
  using (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.shopping_trips t
      where t.id = trip_id and t.owner_id = (select auth.uid()) and t.status = 'open'
    )
  )
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.shopping_trips t
      where t.id = trip_id and t.owner_id = (select auth.uid()) and t.status = 'open'
    )
  );

-- 3. 데이터 통로(Data API)가 바뀐 권한을 바로 알아보게 해요
notify pgrst, 'reload schema';
