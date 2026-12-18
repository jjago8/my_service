-- 스트레칭 가이드 스키마 + 접근 제어 (RLS ON, 정책 없음, anon/authenticated 권한 회수)
create table public.body_parts (
  id         smallint generated always as identity primary key,
  name       text not null unique,
  sort_order smallint not null default 0
);

create table public.stretches (
  id             integer generated always as identity primary key,
  body_part_id   smallint not null references public.body_parts(id) on delete cascade,
  name           text not null,
  description    text not null,
  steps          text[] not null,
  duration_label text not null,
  cautions       text,
  image_url      text,
  image_alt      text,
  image_credit   text,
  sort_order     smallint not null default 0,
  unique (body_part_id, name)
);
create index on public.stretches (body_part_id, sort_order);

alter table public.body_parts enable row level security;
alter table public.stretches  enable row level security;
revoke all on public.body_parts, public.stretches from anon, authenticated;
-- 서비스 롤(백엔드)은 RLS를 우회해 접근한다.
