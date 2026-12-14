-- S7. 가족이 링크를 열고 필요한 물건을 더한다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
-- 새 표는 없어요. trip_items에 source = 'family'로 넣어요.
-- 가족은 로그인하지 않아요(anon). 표를 직접 읽거나 쓸 수 없고, 아래 함수 2개만 부를 수 있어요.

-- 1. 링크 상태만 알려 주는 함수: 'open'(열림) / 'closed'(닫힘) / 'missing'(없음)
--    목록 내용은 절대 돌려주지 않아요 (D3).
create or replace function public.family_link_status(token text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  trip_status text;
begin
  select t.status into trip_status
  from public.shopping_trips t
  where t.share_token = family_link_status.token;

  if not found then
    return 'missing';
  end if;
  return case when trip_status = 'open' then 'open' else 'closed' end;
end;
$$;

-- 2. 가족이 물건을 넣는 함수 (slices.md S7 서버 1~5단계)
--    돌려주는 값: 'added'(넣었어요) / 'missing' / 'closed' / 'invalid'(1~30자 아님) / 'full'(20개 다 참)
create or replace function public.add_family_item(token text, name text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  trip record;
  clean_name text := btrim(coalesce(add_family_item.name, ''));
  family_count int;
begin
  -- 1) 링크 찾기. 동시에 여러 명이 넣어도 20개를 넘지 않게 그 장보기를 잠깐 잠가요.
  select t.id, t.owner_id, t.status into trip
  from public.shopping_trips t
  where t.share_token = add_family_item.token
  for update;

  if not found then
    return 'missing';
  end if;

  -- 2) 진행 중인 장보기만
  if trip.status <> 'open' then
    return 'closed';
  end if;

  -- 3) 이름 1~30자 (D5)
  if char_length(clean_name) < 1 or char_length(clean_name) > 30 then
    return 'invalid';
  end if;

  -- 4) 가족 물건은 링크 하나에 20개까지 (D5)
  select count(*) into family_count
  from public.trip_items i
  where i.trip_id = trip.id and i.source = 'family';

  if family_count >= 20 then
    return 'full';
  end if;

  -- 5) 장보는 사람의 목록에 source = family로 넣기
  insert into public.trip_items (trip_id, owner_id, name, source)
  values (trip.id, trip.owner_id, clean_name, 'family');

  return 'added';
end;
$$;

-- 3. 권한: 가족(anon)과 로그인한 사람만 이 두 함수를 부를 수 있어요.
revoke all on function public.family_link_status(text) from public;
revoke all on function public.add_family_item(text, text) from public;
grant execute on function public.family_link_status(text) to anon, authenticated;
grant execute on function public.add_family_item(text, text) to anon, authenticated;

-- 4. 데이터 통로(Data API)가 새 함수를 바로 알아보게 해요
notify pgrst, 'reload schema';
