-- S2. 장보는 사람이 기본 자주 사는 물건 20개를 받는다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.

-- 1. 자주 사는 물건 표
create table public.frequent_items (
  id uuid primary key default gen_random_uuid(),
  -- 주인 = 로그인한 장보는 사람 (익명 로그인 사용자도 id가 있어요, D1·D2)
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- 물건 이름은 1~30자 (D5)
  name text not null check (char_length(name) between 1 and 30),
  created_at timestamptz not null default now()
);

-- 내 물건을 넣은 순서대로 빨리 찾기 위한 색인
create index frequent_items_owner_created_idx
  on public.frequent_items (owner_id, created_at);

-- 2. 권한 (RLS): 켜 두고, 끄지 않아요
alter table public.frequent_items enable row level security;

-- 장보는 사람은 내 물건만 읽어요
create policy "frequent_items_select_own"
  on public.frequent_items for select
  to authenticated
  using ((select auth.uid()) = owner_id);

-- 장보는 사람은 내 이름으로만 넣어요
create policy "frequent_items_insert_own"
  on public.frequent_items for insert
  to authenticated
  with check ((select auth.uid()) = owner_id);

-- 고치기·지우기 정책은 없어요 (S2 범위 밖. 지우기는 S3에서 만들어요)
-- 로그인 안 한 사람(가족 포함)은 이 표에 아무것도 못 해요
revoke all on public.frequent_items from anon;
-- "표 통째로 비우기"(truncate)는 RLS가 막지 못해서 권한 자체를 빼요
revoke truncate on public.frequent_items from authenticated;

-- 3. 기본 20개 넣기 함수 (D8)
-- 내 물건이 0개일 때만 20개를 한 번에 넣어요. 1개 이상이면 아무것도 안 해요.
-- security invoker: 부른 사람의 권한(RLS) 그대로 돌아가요.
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

  if exists (select 1 from public.frequent_items where owner_id = uid) then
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
end;
$$;

revoke all on function public.seed_default_frequent_items() from public, anon;
grant execute on function public.seed_default_frequent_items() to authenticated;

-- 4. 데이터 통로(Data API)가 새 표를 바로 알아보게 해요
notify pgrst, 'reload schema';
