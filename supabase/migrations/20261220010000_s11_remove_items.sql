-- S11. 장보는 사람이 장보기 목록에서 물건을 뺀다 (2026-12-20, docs/slices.md S11)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
--
-- 지우지 않고 '뺌' 표시만 해요.
-- - 잘못 뺐을 때 '되돌리기'로 그대로(가족 표시·체크까지) 살릴 수 있어요.
-- - 가족이 넣은 물건(family)은 장보는 사람이 다시 넣을 수 없어서(S9 정책), 지우면 되살릴 수 없어요.
--
-- RLS는 켜 둔 그대로예요. 고치기 정책(S8: 내 것 + 진행 중 장보기)을 그대로 써요.
-- 고칠 수 있는 칸만 checked 하나 → checked, removed 두 개로 늘려요.

alter table public.trip_items
  add column if not exists removed boolean not null default false;

comment on column public.trip_items.removed is '장보기 목록에서 뺐는지 (S11). 지우지 않고 표시만 해요';

grant update (removed) on public.trip_items to authenticated;

-- 데이터 통로(Data API)가 새 칸과 권한을 바로 알아보게 해요
notify pgrst, 'reload schema';
