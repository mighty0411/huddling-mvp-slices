-- S10. 장보는 사람이 장보기를 끝내고 링크를 닫는다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
-- 새 표는 없어요. shopping_trips.status, finished_at만 바꿔요. 기록은 지우지 않아요 (D16).

-- 1. "장보기 완료"를 누르면 부르는 함수
--    내 장보기 + 진행 중(open)일 때만 status = 'done', finished_at = 지금으로 바꿔요.
--    S6처럼 사용자에게 장보기 고치기 권한은 주지 않고, 이 한 가지 일만 대신 해요.
--    status가 done이 되면 S7의 가족 함수가 이 링크를 "닫힌 링크"로 봐요 (D4).
--    돌려주는 값: 끝냈으면 true, 이미 끝났거나 내 것이 아니면 false
create or replace function public.finish_trip(trip_id uuid)
returns boolean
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
  set status = 'done', finished_at = now()
  where t.id = finish_trip.trip_id
    and t.owner_id = uid
    and t.status = 'open';

  return found;
end;
$$;

revoke all on function public.finish_trip(uuid) from public, anon;
grant execute on function public.finish_trip(uuid) to authenticated;

-- 2. 데이터 통로(Data API)가 새 함수를 바로 알아보게 해요
notify pgrst, 'reload schema';
