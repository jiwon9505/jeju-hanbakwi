-- 009_missions.sql — 꼬마 탐험대 명소별 · 나이대별 탐험 미션
-- Supabase 대시보드 > SQL Editor 에서 003(해안 명소) 다음에 실행합니다. (여러 번 실행해도 안전)
-- 값은 seed_missions.sql 로 넣습니다. 그 파일은 supabase/missions.json 에서 api/tools/build_missions_seed.py 가 만듭니다.
--
-- 왜 표로 두나: 미션 글을 고칠 때 화면(웹 · 앱)을 다시 내보내지 않고 DB 만 바꾸면 되도록.
-- near_water: 물가에 가야 하는 미션. 바다 신호등이 빨강 · 정보 없음이면 화면이 숨깁니다.

create table if not exists public.missions (
  id          text primary key,                                   -- 'C001-lower-1' (명소-나이대-순서)
  spot_id     text not null references public.coast_spots(id) on delete cascade,
  age         text not null check (age in ('preschool', 'lower', 'upper')),
  type        text not null check (type in ('observe', 'find', 'quiz', 'photo')),
  prompt      text not null,
  hint        text,
  answer      text,                                                -- 관찰 · 사진 미션은 정답 없음
  near_water  boolean not null default false,
  sort_order  integer not null default 0,                          -- 같은 명소 · 나이대 안의 순서
  updated_at  timestamptz not null default now()
);

create index if not exists missions_spot_age_idx on public.missions (spot_id, age);

-- 보안: coast_spots 와 같습니다. 정책 없이 RLS 를 켜서 웹·앱의 공개 키로는 못 읽고, 우리 서버만 읽습니다.
alter table public.missions enable row level security;
revoke all on public.missions from anon, authenticated;
grant  all on public.missions to service_role;
