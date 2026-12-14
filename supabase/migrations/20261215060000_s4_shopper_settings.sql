-- S4. 장보는 사람이 장보기 요일·시간을 정하고 캘린더에 넣는다 (docs/slices.md)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.

-- 1. 장보기 요일·시간 표 (한 사람당 한 줄, 주 1번 - D15)
--    weekday: 0 = 일요일, 1 = 월요일 … 6 = 토요일
--    shop_time: 한국 시각 (예: 10:00)
create table if not exists public.shopper_settings (
  owner_id   uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  weekday    smallint not null check (weekday between 0 and 6),
  shop_time  time not null,
  updated_at timestamptz not null default now()
);

-- 2. RLS: 내 설정만 보고, 넣고, 고칠 수 있어요. 지우기는 만들지 않아요.
alter table public.shopper_settings enable row level security;

drop policy if exists shopper_settings_select_own on public.shopper_settings;
create policy shopper_settings_select_own on public.shopper_settings
  for select to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists shopper_settings_insert_own on public.shopper_settings;
create policy shopper_settings_insert_own on public.shopper_settings
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists shopper_settings_update_own on public.shopper_settings;
create policy shopper_settings_update_own on public.shopper_settings
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- 3. 로그인 안 한 사람(anon)은 아예 못 써요. 로그인한 사람도 지우기·비우기는 못 해요.
revoke all on public.shopper_settings from anon;
revoke delete, truncate on public.shopper_settings from authenticated;

-- 4. 데이터 통로(Data API)가 새 표를 바로 알아보게 해요
notify pgrst, 'reload schema';
