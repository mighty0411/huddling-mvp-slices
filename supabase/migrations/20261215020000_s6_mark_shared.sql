-- S6. 장보는 사람이 가족에게 "뭐 사 올까?" 링크를 보낸다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
-- 새 표는 없어요. shopping_trips.shared_at(S5에서 만든 칸)에 시각만 적어요.

-- 1. 장보기를 직접 고치는 권한은 주지 않아요 (RLS 고치기 정책도 없어요).
--    shared_at은 아래 함수로만, 그리고 "처음 한 번"만 적을 수 있어요.
revoke update on public.shopping_trips from anon, authenticated;

-- 2. "가족에게 묻기"를 누르면 부르는 함수 (D17: 공유 버튼을 누른 것 = 링크를 보낸 것)
--    내 장보기 + 진행 중(open) + shared_at이 비어 있을 때만 지금 시각을 적어요.
--    security definer: 사용자에게 고치기 권한을 주지 않고, 이 한 가지 일만 대신 해요.
--    그래서 안에서 auth.uid()로 "내 것"인지 꼭 확인해요.
create or replace function public.mark_trip_shared(trip_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in';
  end if;

  update public.shopping_trips t
  set shared_at = now()
  where t.id = mark_trip_shared.trip_id
    and t.owner_id = uid
    and t.status = 'open'
    and t.shared_at is null;
end;
$$;

revoke all on function public.mark_trip_shared(uuid) from public, anon;
grant execute on function public.mark_trip_shared(uuid) to authenticated;

-- 3. 데이터 통로(Data API)가 새 함수를 바로 알아보게 해요
notify pgrst, 'reload schema';
