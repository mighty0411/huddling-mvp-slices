-- S4. 장보기 설정에 '캘린더에 넣은 일정' 칸을 더해요 (2026-12-20, docs/slices.md S4)
-- Supabase 대시보드 > SQL Editor에 통째로 붙여 넣고 Run 하면 돼요. 한 번만 실행해요.
--
-- 바뀐 점
-- - calendar_added_for: '캘린더에 추가'를 눌렀을 때의 요일·나가는 시각 (예: '5 12:00').
--   비어 있으면 아직 안 넣음, 지금 설정과 다르면 날을 바꾼 뒤라 다시 넣어야 함, 같으면 넣음.
--
-- RLS는 그대로예요. 지금 정책이 '내 줄만 보고·넣고·고치기'라서 새 칸에도 똑같이 적용돼요.

alter table public.shopper_settings
  add column if not exists calendar_added_for text;

comment on column public.shopper_settings.calendar_added_for is '캘린더에 추가를 눌렀을 때의 요일·나가는 시각 (예: 5 12:00). 비어 있으면 아직 안 넣음';

-- 데이터 통로(Data API)가 새 칸을 바로 알아보게 해요
notify pgrst, 'reload schema';
