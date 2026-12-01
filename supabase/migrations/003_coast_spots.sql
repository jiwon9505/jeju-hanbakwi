-- 003_coast_spots.sql — 꼬마 탐험대: 해안 명소 테이블
-- Supabase 대시보드 > SQL Editor 에서 001·002 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- spots(관광지)와 따로 둔 이유:
--   공공데이터에는 포구·항·해안 명소를 한데 모은 자료가 없어서 직접 만든 자료이고,
--   아이와 지킬 것(kid_tip)·권역(region)처럼 이 주제에만 있는 칸이 있기 때문입니다.

create table if not exists public.coast_spots (
  id                text primary key,                     -- 'C001' 처럼 우리가 붙인 번호 (화면도 이 번호를 씁니다)
  name              text not null,
  kind              text not null check (kind in ('beach', 'sight', 'port', 'island')),
  region            text not null check (region in ('east', 'west', 'south', 'north')),
  area              text not null default '',             -- 예: 제주시 이호일동
  lat               double precision,
  lng               double precision,
  overview          text not null default '',
  kid_tip           text not null default '',             -- 아이와 갈 때 지킬 것 한 줄
  image_url         text,                                 -- 저작권 없는(CC0·퍼블릭 도메인) 사진만. 없으면 null
  image_credit      text,
  image_license     text,
  image_source_url  text,
  updated_at        timestamptz not null default now()
);

create index if not exists coast_spots_region_idx on public.coast_spots (region);

-- 보안: spots 와 같습니다. 정책 없이 RLS 를 켜서 웹·앱의 공개 키로는 못 읽고, 우리 서버만 읽습니다.
alter table public.coast_spots enable row level security;
revoke all on public.coast_spots from anon, authenticated;
grant  all on public.coast_spots to service_role;
