-- S5. 장보는 사람이 자주 사는 물건을 훑고 점검을 완료한다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.

-- 1. 장보기 표 (점검 1번 = 장보기 1번, D6)
create table public.shopping_trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  status text not null default 'open' check (status in ('open', 'done')),
  checked_at timestamptz,   -- 점검 완료 시각 (⭐ 지표)
  -- 가족 링크 코드: 겹치지 않는 긴 무작위 글자 (S6에서 씀)
  share_token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  shared_at timestamptz,    -- 공유 버튼 누른 시각 (S6)
  finished_at timestamptz,  -- 장보기 완료 시각 (S10)
  created_at timestamptz not null default now()
);

-- 한 사람당 진행 중(open)인 장보기는 하나만
create unique index shopping_trips_one_open_per_owner
  on public.shopping_trips (owner_id) where status = 'open';

-- 2. 이번 장보기 목록의 물건 표
create table public.trip_items (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.shopping_trips (id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),  -- 30자까지 (D5)
  source text not null check (source in ('scan', 'family', 'manual')),  -- 넣은 곳 (D12, D17)
  checked boolean not null default false,  -- 샀는지 (S8)
  created_at timestamptz not null default now()
);

create index trip_items_trip_created_idx on public.trip_items (trip_id, created_at);

-- 3. 권한 (RLS): 켜 두고, 끄지 않아요
alter table public.shopping_trips enable row level security;
alter table public.trip_items enable row level security;

-- 장보는 사람은 내 장보기만 읽고 만들어요 (share_token도 나만 봐요)
create policy "shopping_trips_select_own"
  on public.shopping_trips for select
  to authenticated
  using ((select auth.uid()) = owner_id);

create policy "shopping_trips_insert_own"
  on public.shopping_trips for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

-- 장보는 사람은 내 장보기의 물건만 읽어요
create policy "trip_items_select_own"
  on public.trip_items for select
  to authenticated
  using ((select auth.uid()) = owner_id);

-- 물건은 "내 장보기"에만, 내 이름으로만 넣어요
create policy "trip_items_insert_own"
  on public.trip_items for insert
  to authenticated
  with check (
    (select auth.uid()) = owner_id
    and exists (
      select 1 from public.shopping_trips t
      where t.id = trip_id and t.owner_id = (select auth.uid())
    )
  );

-- 고치기·지우기 정책은 없어요 (S6·S8·S10에서 필요한 것만 더해요)
-- 로그인 안 한 사람(가족 포함)은 표에 직접 접근하지 못해요 (가족 함수는 S7에서)
revoke all on public.shopping_trips from anon;
revoke all on public.trip_items from anon;
-- "표 통째로 비우기"(truncate)는 RLS가 막지 못해서 권한 자체를 빼요
revoke truncate on public.shopping_trips from authenticated;
revoke truncate on public.trip_items from authenticated;

-- 4. "점검 완료" 함수: 한 번에 처리해요
--   ① 새 장보기 (open, 점검 완료 시각 = 지금, 새 링크 코드)
--   ② 고른 물건을 source = scan 으로 넣기 (이름은 내 자주 사는 물건에서만 가져와요)
-- 이미 open 장보기가 있으면 "한 사람당 하나" 규칙에 걸려서 아무것도 만들어지지 않아요.
-- security invoker: 부른 사람의 권한(RLS) 그대로 돌아가요.
create or replace function public.complete_check(item_ids uuid[])
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  new_trip uuid;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;

  insert into public.shopping_trips (owner_id, status, checked_at)
  values (uid, 'open', now())
  returning id into new_trip;

  -- 자주 사는 물건 순서대로, 1밀리초씩 늘려서 순서를 남겨요
  insert into public.trip_items (trip_id, owner_id, name, source, created_at)
  select new_trip, uid, f.name, 'scan',
         now() + (row_number() over (order by f.created_at, f.id)) * interval '1 millisecond'
  from public.frequent_items f
  where f.owner_id = uid
    and f.id = any (coalesce(item_ids, '{}'));

  return new_trip;
end;
$$;

revoke all on function public.complete_check(uuid[]) from public, anon;
grant execute on function public.complete_check(uuid[]) to authenticated;

-- 5. 데이터 통로(Data API)가 새 표를 바로 알아보게 해요
notify pgrst, 'reload schema';
