-- 008_coast_spots_info.sql — 해안 명소 정보 카드 칸 추가 (주소 · 추천 시간 · 탐험 포인트 · 출처 · 확인한 날 · 사진 종류)
-- Supabase 대시보드 > SQL Editor 에서 007 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 왜: 보호자가 "어디에 있고, 얼마나 머물고, 무엇을 보면 되는지"와 "이 정보를 믿어도 되는지"를 한 카드에서 보게 하려고.
--     확인하지 못한 값은 지어내지 않고 비워 둡니다. 그래서 모든 칸이 null 을 허용하고, 기본 상태는 '검증 필요'입니다.
-- 값은 seed_coast_spots.sql 을 다시 실행하면 들어갑니다.

alter table public.coast_spots add column if not exists address         text;     -- 공공 자료(TourAPI)에서 가져온 주소만
alter table public.coast_spots add column if not exists stay_minutes    integer;  -- 추천 머무는 시간(분). 사실이 아닌 어림 추천
alter table public.coast_spots add column if not exists explore_points  text[];   -- overview 글에서 뽑은 탐험 포인트
alter table public.coast_spots add column if not exists image_kind      text;     -- image_url 의 종류
alter table public.coast_spots add column if not exists info_source     text;     -- 주소 · 운영 정보를 어디서 가져왔는지
alter table public.coast_spots add column if not exists info_checked_at date;     -- 그 정보를 확인한 날
alter table public.coast_spots add column if not exists hours           text;     -- 운영시간 (해변 · 포구는 null)
alter table public.coast_spots add column if not exists fee             text;     -- 요금
alter table public.coast_spots add column if not exists closed_days     text;     -- 쉬는 날
alter table public.coast_spots add column if not exists info_status     text not null default '검증 필요';

-- 값의 종류를 DB 에서도 막습니다(제약 이름이 있으면 건너뛰어 여러 번 실행해도 안전).
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'coast_spots_image_kind_check') then
    alter table public.coast_spots add constraint coast_spots_image_kind_check
      check (image_kind is null or image_kind in ('photo', 'illustration', 'ai'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'coast_spots_info_status_check') then
    alter table public.coast_spots add constraint coast_spots_info_status_check
      check (info_status in ('확인됨', '검증 필요'));
  end if;
end $$;
