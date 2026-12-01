-- 005_sea_life_catch.sql — 계절 대표 생물 중 수산 생물(어종) 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 004 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- top_species 는 이제 "그 권역·계절의 대표 생물"(권역 안에서 계절끼리 겹치지 않음)이고,
-- 그중 잡거나 따는 수산 생물을 화면에서 따로 표시하려고 칸을 하나 더 둡니다.

alter table public.sea_life_stats add column if not exists catch_species text[] not null default '{}';
