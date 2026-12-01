-- 004_sea_life.sql — 마을어장 생물 조사 요약 (권역 × 계절)
-- Supabase 대시보드 > SQL Editor 에서 003 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 원본 CSV(수만 줄)를 통째로 넣지 않고, api/tools/build_sea_life.py 가 만든 요약(32칸)만 넣습니다.
-- 화면이 보여 주는 것은 요약뿐이라, DB 를 작고 빠르게 두려고요.

create table if not exists public.sea_life_stats (
  taxon          text not null check (taxon in ('benthos', 'seaweed')),     -- 저서동물(수산 생물) · 해조류
  region         text not null check (region in ('east', 'west', 'south', 'north')),
  season         text not null check (season in ('spring', 'summer', 'autumn', 'winter')),
  samples        int  not null,              -- 조사 횟수 (해·차수·정점·라인·수심이 같으면 한 번)
  species_count  int  not null,              -- 출현종 수 (누적)
  density        double precision,           -- 조사 한 번 평균 개체수 (마리/㎡). 해조류는 자료에 없어 null
  biomass        double precision,           -- 조사 한 번 평균 생물량 (g/㎡)
  top_species    text[] not null default '{}',  -- 가장 많은 조사에서 나온 종 3개
  years          int[]  not null default '{}',  -- 이 칸에 들어간 조사 연도
  updated_at     timestamptz not null default now(),
  primary key (taxon, region, season)
);

-- 보안: 다른 테이블과 같습니다. 우리 서버(service_role)만 읽습니다.
alter table public.sea_life_stats enable row level security;
revoke all on public.sea_life_stats from anon, authenticated;
grant  all on public.sea_life_stats to service_role;
