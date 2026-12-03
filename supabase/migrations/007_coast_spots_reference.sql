-- 007_coast_spots_reference.sql — 해안 명소에 '주의' 한 줄과 '공식 링크' 칸 추가
-- Supabase 대시보드 > SQL Editor 에서 006 다음에 실행합니다. (여러 번 실행해도 안전)
--
-- 왜: 2026 제주대 부트캠프 기업 과제 트윈쉽스 참고자료(R1) 3절 「해안 장소 목록」의 주의 · 공식 링크를 붙입니다.
--     운항 · 개방 여부처럼 바뀌는 정보는 적지 않고 공식 링크로 보내기 위해서입니다.
--     참고자료에 정확히 같은 곳이 있을 때만 채우고, 없으면 null 로 둡니다(지어내지 않기).
-- 값은 seed_coast_spots.sql 을 다시 실행하면 들어갑니다.

alter table public.coast_spots add column if not exists caution      text;  -- 참고자료의 '주의' 한 줄 (한국어)
alter table public.coast_spots add column if not exists official_url text;  -- 참고자료의 '공식 링크' 하나
