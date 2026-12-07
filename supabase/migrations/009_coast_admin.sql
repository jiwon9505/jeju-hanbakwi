-- 009_coast_admin.sql — 꼬마 탐험대 해안 명소(coast_spots) 숨김 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 008_admin.sql 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 왜: 관리자가 공사 · 기상 · 출입 통제 등으로 해안 명소를 지우지 않고 임시 숨김/다시 보이기 할 수 있게 합니다.

alter table public.coast_spots add column if not exists hidden boolean not null default false;

notify pgrst, 'reload schema';
