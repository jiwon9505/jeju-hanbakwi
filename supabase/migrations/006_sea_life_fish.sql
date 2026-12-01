-- 006_sea_life_fish.sql — 그 바다에서 잡히는 물고기 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 005 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 마을어장 조사에는 물고기가 없어서, 제주 수협 위판 기록(공공데이터 15059417)으로 권역 × 계절 대표 물고기를 만듭니다.
-- 저서동물(수산 생물) 줄에만 채우고, 해조류 줄은 비워 둡니다.

alter table public.sea_life_stats add column if not exists fish_species text[] not null default '{}';  -- 대표 물고기 (계절끼리 안 겹침)
alter table public.sea_life_stats add column if not exists fish_count   int;                           -- 그 권역 · 계절에 위판된 물고기 종 수
alter table public.sea_life_stats add column if not exists fish_days    int;                           -- 위판한 날 수
