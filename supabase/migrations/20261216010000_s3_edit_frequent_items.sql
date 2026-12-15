-- S3. 장보는 사람이 자주 사는 물건을 빼고 더한다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
-- RLS는 켜 둔 그대로예요.

-- 1. 자주 사는 물건 빼기: 내 것만 지울 수 있어요 (더하기 정책은 S2에서 이미 "내 것만")
drop policy if exists "frequent_items_delete_own" on public.frequent_items;
create policy "frequent_items_delete_own"
  on public.frequent_items for delete
  to authenticated
  using ((select auth.uid()) = owner_id);

-- 이름 고치기는 없어요 (D9). 고치기 권한은 아예 빼요.
revoke update on public.frequent_items from anon, authenticated;

-- 2. "기본 목록 받음" 기록 표 (2026-12-16 결정: 기본 20개는 처음 한 번만)
--    다 빼도 기본 20개가 다시 생기지 않게, 받은 적이 있는지만 남겨요.
create table if not exists public.frequent_items_seeded (
  owner_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  seeded_at timestamptz not null default now()
);

alter table public.frequent_items_seeded enable row level security;

drop policy if exists "frequent_items_seeded_select_own" on public.frequent_items_seeded;
create policy "frequent_items_seeded_select_own"
  on public.frequent_items_seeded for select
  to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "frequent_items_seeded_insert_own" on public.frequent_items_seeded;
create policy "frequent_items_seeded_insert_own"
  on public.frequent_items_seeded for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

-- 기록은 넣기만 해요. 고치기·지우기·비우기 권한은 없어요.
revoke all on public.frequent_items_seeded from anon;
revoke update, delete, truncate on public.frequent_items_seeded from authenticated;

-- 이미 자주 사는 물건이 있는 사람은 "받음"으로 미리 기록해요 (20개가 또 생기지 않게)
insert into public.frequent_items_seeded (owner_id, seeded_at)
select owner_id, min(created_at) from public.frequent_items group by owner_id
on conflict (owner_id) do nothing;

-- 3. 기본 20개 넣기 함수를 "처음 한 번만"으로 바꿔요 (S2 함수, 이름과 하는 일은 그대로)
create or replace function public.seed_default_frequent_items()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in';
  end if;

  -- 같은 사람이 동시에 두 번 불러도 한 번만 넣게 줄을 세워요 (40개 방지)
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));

  -- 이미 받은 적 있으면 아무것도 안 해요 (다 빼서 0개여도 다시 넣지 않아요)
  if exists (select 1 from public.frequent_items_seeded where owner_id = uid) then
    return;
  end if;

  -- 기록은 없지만 물건이 있으면 기록만 남겨요
  if exists (select 1 from public.frequent_items where owner_id = uid) then
    insert into public.frequent_items_seeded (owner_id) values (uid);
    return;
  end if;

  -- created_at을 1밀리초씩 늘려서 D8 순서가 그대로 남게 해요
  insert into public.frequent_items (owner_id, name, created_at)
  select uid, d.name, now() + (d.ord * interval '1 millisecond')
  from unnest(array[
    '우유', '계란', '두부', '요구르트', '치즈',
    '양파', '대파', '감자', '콩나물', '바나나',
    '쌀', '라면', '식용유', '간장',
    '휴지', '키친타월', '주방세제', '세탁세제', '물티슈', '쓰레기봉투'
  ]) with ordinality as d (name, ord);

  insert into public.frequent_items_seeded (owner_id) values (uid);
end;
$$;

revoke all on function public.seed_default_frequent_items() from public, anon;
grant execute on function public.seed_default_frequent_items() to authenticated;

-- 4. 데이터 통로(Data API)가 바뀐 것을 바로 알아보게 해요
notify pgrst, 'reload schema';
