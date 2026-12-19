-- 연관 부위 (F9): 부위별 "함께 풀어주면 좋은 부위"와 이유. RLS ON, 정책 없음, anon/authenticated 권한 회수.
create table public.body_part_relations (
  body_part_id         smallint not null references public.body_parts(id) on delete cascade,
  related_body_part_id smallint not null references public.body_parts(id) on delete cascade,
  reason               text not null,
  image_url            text,                -- 근육 그림 (예: /images/related/chest-front.svg)
  image_alt            text,
  sort_order           smallint not null default 0,
  primary key (body_part_id, related_body_part_id),
  check (body_part_id <> related_body_part_id)
);
create index on public.body_part_relations (related_body_part_id);

alter table public.body_part_relations enable row level security;
revoke all on public.body_part_relations from anon, authenticated;
-- 서비스 롤(백엔드)은 RLS를 우회해 접근한다.
