-- S4. 장보기 설정에 '첫 알림 날짜' 칸을 더해요 (2026-12-20, docs/slices.md S4)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
--
-- 바뀐 점
-- - start_date: 사용자가 고른 첫 장보기 날. 이 날부터 매주 같은 요일에 알림이 와요. (비어 있으면 가장 가까운 그 요일부터)
-- - shop_time 은 그대로 '집에서 나가는 시각'이에요. 알림은 그 30분 전이에요.
--
-- RLS는 그대로예요. 지금 정책이 '내 줄만 보고·넣고·고치기'라서 새 칸에도 똑같이 적용돼요.

alter table public.shopper_settings
  add column if not exists start_date date;

comment on column public.shopper_settings.start_date is '첫 장보기 날짜 (한국 날짜). 이 날부터 매주 weekday 요일';
comment on column public.shopper_settings.shop_time is '집에서 나가는 시각 (한국 시각). 점검 알림은 30분 전';

-- 데이터 통로(Data API)가 새 칸을 바로 알아보게 해요
notify pgrst, 'reload schema';
