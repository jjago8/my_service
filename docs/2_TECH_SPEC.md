# 2. 기술명세서 (TECH SPEC)

> 상태: 확정 v1.0 / 작성일: 2026-12-18
> 전제: `1_PRD.md`.

## 1. 설계 원칙
1. **인증은 검증된 서비스(Supabase Auth)에 맡긴다.** 비밀번호 저장·해시·세션 발급을 직접 구현하지 않는다.
2. **로컬과 운영의 차이는 환경변수뿐이다.** 코드에 주소·키를 하드코딩하지 않는다. 로컬은 SQLite 파일 + 개발용 인증, 운영은 Supabase이며, 백엔드의 데이터 계층이 `DB_MODE`로 구현을 고른다.
3. **프론트는 DB에 직접 접근하지 않는다.** 모든 데이터는 백엔드 API를 거친다.
4. **인프라 작업은 MCP를 우선 사용하고, MCP로 불가능할 때만 CLI를 쓴다.** (12장)
5. 범위는 PRD의 "만들 기능"으로 제한한다.

## 2. 아키텍처
```
[브라우저: front/]
   ├─ 가입·로그인·로그아웃 ──▶ Supabase Auth  (공개 키)
   │                               └─ JWT 발급
   └─ 데이터 요청 (Authorization: Bearer JWT)
          ▼
   [API 서버: back/]  ── JWT 검증 ── 서비스 롤 키 ──▶ Supabase DB (db/)
```
- 배포: front = Render 정적 사이트, back = Render 웹 서비스, DB·Auth = Supabase.

**로컬 단계 구성 (Supabase 없음):**
```
[브라우저: front/ (VITE_AUTH_MODE=dev)] ── 개발용 토큰 ──▶ [back/ (AUTH_MODE=dev, DB_MODE=local)] ──▶ db/local.sqlite
```
- 로컬 단계의 목적은 화면·API·데이터 흐름의 기능 확인이다. 실제 가입·로그인 검증은 Supabase 전환 후에 한다.

## 3. 기술 스택 (확정)
| 영역 | 선택 | 이유 |
|---|---|---|
| 프론트 | React + Vite (+ React Router) | 화면 5개의 SPA, 정적 배포 |
| 스타일 | 최소한의 순수 CSS | 디자인 비중 최소화 |
| 인증 클라이언트 | `@supabase/supabase-js` | Auth 전용 사용 |
| 백엔드 | Node + Express | 프론트와 같은 언어, Render 배포 용이 |
| JWT 검증 | `jose` (Supabase JWKS 공개키로 검증) | JWT 비밀키를 서버에 둘 필요 없음 |
| 입력 검증 | `zod` | 경로·쿼리 파라미터 검증 |
| 보안 헤더/CORS | `helmet`, `cors` | rate limit은 MVP 제외 |
| DB 접근 (운영) | 백엔드에서 `supabase-js` (서비스 롤) | ORM 없이 단순하게 |
| DB 접근 (로컬) | Node 24 내장 `node:sqlite` + 파일 `db/local.sqlite` | 설치·네이티브 빌드 불필요. 실험적 모듈 경고가 뜰 수 있음. 문제 시 `better-sqlite3`로 교체 |
| 데이터 계층 | `back/src/data/` 인터페이스 1개 + 구현 2개(sqlite, supabase) | `DB_MODE`로 선택. 라우트 코드는 구현을 모른다 |
| 인증 (로컬) | 개발용 가짜 인증 (`AUTH_MODE=dev`) | 운영 유입 방지 장치 필수 (8장, 10장) |
| 언어 | **JavaScript (ES 모듈)** — 확정 | 초기 설정 비용 없음. 두 데이터 계층의 반환 형태는 JSDoc 타입 주석과 계약 테스트(같은 시드로 두 구현의 응답 비교)로 보완 |

## 4. 폴더 구조
```
메인퀘스트/
├─ CLAUDE.md                 # 모든 세션이 계획 문서를 먼저 읽도록 지시
├─ docs/                     # 계획 문서 5종
├─ front/                    # React 앱
│  ├─ public/images/         # 스트레칭 이미지
│  └─ src/
├─ back/                     # Express API
│  └─ src/
│     ├─ data/               # 데이터 계층 (index, sqlite, supabase)
│     └─ auth/               # JWT 검증, 개발용 인증
├─ db/                       # DB 관련 파일
│  ├─ seed.json              # 시드 원본 (부위·스트레칭) — 유일한 원본
│  ├─ local-schema.sql       # SQLite 스키마
│  ├─ local.sqlite           # 로컬 DB 파일 (git 제외, seed.json으로 재생성)
│  ├─ scripts/               # seed-local, seed-supabase 스크립트
│  └─ supabase/
│     ├─ config.jsonc
│     └─ migrations/         # Postgres 스키마, RLS
├─ package.json              # (기존) supabase CLI devDependency
└─ .gitignore                # key.txt, .env*, node_modules, db/local.sqlite
```
- Supabase CLI는 작업 폴더 아래 `supabase/`를 기대하므로, `db/`를 작업 폴더로 지정해 실행한다. (`npx supabase --workdir db ...`)
- `.env` 파일은 front/, back/ 각각에 두며 저장소에 올리지 않는다. 대신 `.env.example`을 올린다.

## 5. 환경변수
| 변수 | 위치 | 공개 여부 | 설명 |
|---|---|---|---|
| `VITE_SUPABASE_URL` | front | 공개 | Supabase 프로젝트 URL |
| `VITE_SUPABASE_ANON_KEY` | front | 공개 | 공개(publishable) 키 |
| `VITE_API_BASE_URL` | front | 공개 | 백엔드 주소 |
| `SUPABASE_URL` | back | 비공개 | |
| `SUPABASE_SERVICE_ROLE_KEY` | back | **비밀** | 서버 전용. 프론트·저장소·로그에 절대 노출 금지 |
| `CORS_ORIGIN` | back | 비공개 | 허용할 프론트 주소 (로컬/운영 각각) |
| `PORT` | back | | Render가 주입 |
| `DB_MODE` | back | | `local`(SQLite) \| `supabase`. 운영은 `supabase` |
| `SQLITE_PATH` | back | | 로컬 전용. 기본 `../db/local.sqlite` |
| `AUTH_MODE` | back | | `dev`(가짜 인증) \| `supabase`. 운영은 `supabase` |
| `NODE_ENV` | back | | 운영은 `production` |
| `VITE_AUTH_MODE` | front | 공개 | `dev` \| `supabase`. 운영 빌드는 `supabase` |

## 6. 데이터베이스 스키마
**운영(Postgres): `db/supabase/migrations`.** 로컬(SQLite): `db/local-schema.sql` — 같은 컬럼을 쓰되 아래 차이만 둔다.
- `steps`: Postgres는 `text[]`, SQLite는 JSON 문자열 `TEXT`. 데이터 계층이 API 응답에서 배열로 통일한다.
- `generated always as identity` → SQLite는 `INTEGER PRIMARY KEY AUTOINCREMENT`.
- RLS·권한 회수는 Postgres에만 해당.
- 시드 원본은 `db/seed.json` 하나이며, `seed-local`·`seed-supabase` 스크립트가 각각 적재한다.

```sql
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
  steps          text[] not null,        -- 순서 있는 수행 단계
  duration_label text not null,          -- 예: "30초 x 2회"
  cautions       text,
  image_url      text,                   -- 예: /images/neck-side-tilt.jpg
  image_alt      text,
  image_credit   text,                   -- 출처·라이선스
  sort_order     smallint not null default 0,
  unique (body_part_id, name)            -- 같은 부위 안에서 이름 중복 금지(시드 재적재를 멱등하게)
);
create index on public.stretches (body_part_id, sort_order);

-- 접근 제어: RLS 켜고 정책은 만들지 않는다 (anon/authenticated는 직접 접근 불가).
alter table public.body_parts enable row level security;
alter table public.stretches  enable row level security;
revoke all on public.body_parts, public.stretches from anon, authenticated;
-- 서비스 롤(백엔드)은 RLS를 우회해 읽는다.
```
- 사용자 정보는 Supabase Auth(`auth.users`)가 관리하며 별도 테이블을 만들지 않는다.

**연관 부위 (F9, 마이그레이션 `20261219000000_body_part_relations.sql`):**
```sql
create table public.body_part_relations (
  body_part_id         smallint not null references public.body_parts(id) on delete cascade,
  related_body_part_id smallint not null references public.body_parts(id) on delete cascade,
  reason               text not null,      -- 연관 이유(쉬운 말)
  image_url            text,               -- 근육 그림 예: /images/related/chest-front.svg
  image_alt            text,
  sort_order           smallint not null default 0,
  primary key (body_part_id, related_body_part_id),
  check (body_part_id <> related_body_part_id)
);
alter table public.body_part_relations enable row level security;
revoke all on public.body_part_relations from anon, authenticated;
```
- 시드(`db/seed.json`)는 부위마다 `related: [{ "name": "<부위 이름>", "reason": "...", "image_url": "/images/related/x.svg", "image_alt": "..." }]`를 둔다(없으면 빈 목록). 로컬 SQLite도 같은 컬럼.
- 시드: `db/seed.json` 하나가 원본이며 `seed-local.mjs`·`seed-supabase.mjs`가 읽어 적재한다 (부위 6~10개, 스트레칭 약 18~30개). 이미지 경로는 시드에 포함한다.

## 7. API 명세 (back)
모든 `/api/*`는 `Authorization: Bearer <JWT>` 필수. 응답은 JSON.

| 메서드·경로 | 인증 | 설명 | 성공 응답 |
|---|---|---|---|
| `GET /health` | 불필요 | 상태 확인 (Render 헬스체크) | `{ "ok": true }` |
| `GET /api/body-parts` | 필요 | 부위 목록 | `[{ id, name }]` (sort_order 순) |
| `GET /api/body-parts/:id/stretches` | 필요 | 부위별 스트레칭 목록 | `[{ id, name, image_url, image_alt, duration_label }]` |
| `GET /api/stretches/:id` | 필요 | 스트레칭 상세 | 스트레칭 전체 필드 |
| `GET /api/body-parts/:id/related` | 필요 | 연관 부위 목록 (F9) | `[{ id, name, reason, image_url, image_alt }]` (sort_order 순, 없으면 `[]`, 부위가 없으면 404) |

오류 응답 형식: `{ "error": "메시지" }` — 내부 정보 미노출.
| 상태 | 상황 |
|---|---|
| 400 | `:id`가 정수가 아님 (zod 검증 실패) |
| 401 | 토큰 없음/만료/위조 |
| 404 | 존재하지 않는 id |
| 500 | 서버 오류 (일반 문구만 반환, 상세는 서버 로그) |

## 8. 인증 흐름
1. 프론트가 `supabase.auth.signUp / signInWithPassword`로 가입·로그인한다. (이메일 확인 OFF이므로 가입 직후 세션이 생성된다.)
2. 프론트는 세션의 액세스 토큰(JWT)을 API 호출 헤더에 싣는다. 토큰 갱신은 supabase-js가 처리한다.
3. 백엔드 미들웨어가 JWKS로 서명, 만료, `iss`, `aud`(authenticated)를 검증한다. 실패 시 401.
4. 프론트의 보호 라우트: 세션이 없으면 `/login`으로 이동한다. (UX용이며, 실제 보호는 백엔드 검증)
5. 로그아웃: `supabase.auth.signOut()` 후 로컬 상태를 비운다.

**개발용 가짜 인증 (로컬 단계 전용):**
- front `VITE_AUTH_MODE=dev`: 가입·로그인 화면은 그대로 보이되 Supabase를 호출하지 않고, 입력과 무관하게 고정 개발 토큰(`dev-token`)을 세션으로 저장한다. 화면 상단에 "개발용 인증" 배지를 표시한다.
- back `AUTH_MODE=dev`: `Authorization: Bearer dev-token`만 통과시키고 그 외는 401.
- **운영 유입 방지 (필수):**
  1. back은 `NODE_ENV=production`이면서 `AUTH_MODE=dev` 또는 `DB_MODE=local`이면 **시작 시 오류로 종료**한다.
  2. front는 프로덕션 빌드 시 `VITE_AUTH_MODE=dev`면 **빌드를 실패**시킨다.
  3. Render 환경변수에 `AUTH_MODE=supabase`, `DB_MODE=supabase`를 명시한다.
  4. 운영 URL에서 `dev-token`으로 호출해 401이 나오는지 최종 체크리스트로 확인한다.

## 9. 비밀번호 정책
- Supabase Auth 설정으로 서버에서 강제한다: 최소 길이와 문자 구성 요건. (확정: 8자 이상 + 영문 대문자·소문자 + 숫자)
- 프론트 폼에서도 같은 규칙을 안내·검증한다 (UX용). 신뢰 기준은 서버 설정이다.
- 설정은 `db/supabase/config.jsonc`(설치된 CLI v3 형식)의 auth 항목으로 관리하고 `config push`로 반영한다. (Supabase MCP에는 Auth 설정 변경이 없으므로 CLI 사용, 12장)

## 10. 보안 구현 목록 (MVP)
| 항목 | 구현 |
|---|---|
| 비밀값 관리 | 서비스 롤 키는 back 환경변수/Render 환경변수에만. `.env*`, `key.txt`는 `.gitignore`. 커밋 전 비밀값 포함 여부 점검 |
| 프론트 배포물 | 공개 키(anon)와 URL만 포함 |
| API 보호 | 전 `/api/*`에 JWT 검증 미들웨어 |
| DB 보호 | 모든 테이블 RLS ON, 정책 없음, anon/authenticated 권한 회수 |
| 입력 검증 | zod로 파라미터 검증 |
| CORS | 허용 도메인만 (로컬 주소 / 배포 프론트 주소) |
| 보안 헤더 | helmet |
| 오류 처리 | 전역 오류 핸들러로 일반 메시지만 반환 |
| 전송 구간 | 운영은 HTTPS (Render·Supabase 기본 제공) |
| 점검 | Supabase advisor(`get_advisors`)로 보안 경고 0건 확인 |
| Auth URL 설정 | Site URL과 리다이렉트 허용 목록을 배포 주소로 설정 |
| 개발용 인증 차단 | 8장의 운영 유입 방지 4종. 운영에서 `dev-token`이 401인지 확인 |

**알려진 한계 (MVP에서 수용):**
- `front/public/images/`의 이미지 파일은 URL을 알면 비로그인으로도 열린다. 비민감 콘텐츠이므로 수용하며, 이후 과제로 Supabase Storage 비공개 버킷을 검토한다.
- 이메일 확인·CAPTCHA·rate limit 미적용 (PRD 11장).

## 11. 프론트 화면·라우트
| 경로 | 화면 | 보호 |
|---|---|---|
| `/signup` | 회원가입 | 공개 |
| `/login` | 로그인 | 공개 |
| `/` | 부위 선택(몸 그림) | 로그인 필요 |
| `/body-parts/:id` | 부위별 스트레칭 목록 + "함께 풀어주면 좋은 부위" 카드(F9, 연관이 없으면 숨김, 항목마다 근육 그림 표시) | 로그인 필요 |
| `/stretches/:id` | 스트레칭 상세 (이미지, 단계, 시간/횟수, 주의사항, 의학적 조언 아님 고지) | 로그인 필요 |
- 로딩·오류·빈 상태 표시 포함. 이미지 없으면 플레이스홀더.

## 12. 인프라 작업 도구 (MCP 우선, 불가피하면 CLI)
| 작업 | 도구 |
|---|---|
| 스키마 적용 | Supabase MCP `apply_migration` (파일은 `db/supabase/migrations`에도 보관) |
| 시드/확인 쿼리 | Supabase MCP `execute_sql` |
| 보안·성능 점검 | Supabase MCP `get_advisors` |
| URL·공개 키 조회 | Supabase MCP `get_project_url`, `get_publishable_keys` |
| 테이블/로그 확인 | Supabase MCP `list_tables`, `query_logs` |
| **Auth 설정(비밀번호 정책, 이메일 확인 OFF, Site URL)** | **CLI** `npx supabase --workdir db config push` 또는 대시보드 (MCP에 해당 도구 없음) |
| Render 서비스 생성 | Render MCP `create_static_site`, `create_web_service` |
| Render 환경변수 | Render MCP `update_environment_variables` |
| 배포·로그 확인 | Render MCP `trigger_deploy`, `get_deploy`, `list_logs` |
- 비밀값(서비스 롤 키)을 채팅·로그·커밋에 출력하지 않는다.

## 13. 로컬 개발과 배포
**로컬 단계 (확정):** Docker·Supabase 없이 진행한다.
1. `db/seed.json` 작성 → `seed-local` 실행으로 `db/local.sqlite` 생성
2. back 실행 (`DB_MODE=local`, `AUTH_MODE=dev`), front 실행 (`VITE_AUTH_MODE=dev`)
3. 화면 흐름(목록 → 상세, 이미지, 보호 라우트)과 API(401/404/400 포함)를 기능 확인
4. 기능 확인이 끝나면 즉시 Supabase 전환으로 넘어간다. 로컬 단계에서 기능을 더 늘리지 않는다.

**Supabase 전환:**
1. Supabase 프로젝트 확정 → 마이그레이션 적용 → `seed-supabase`로 시드 적재 → Auth 설정 반영
2. back의 `supabase` 데이터 계층 구현 연결 + JWT 검증 활성화, front의 `supabase` 인증 연결
3. 로컬에서 `DB_MODE=supabase`, `AUTH_MODE=supabase`로 실제 가입·로그인·조회 확인 (이 시점에 비로소 진짜 인증을 검증)

**배포:**
1. (위 전환 완료)
2. Render: back 웹 서비스 배포 → 주소 확인
3. Render: front 정적 사이트 배포 (`VITE_*` 주입)
4. back의 `CORS_ORIGIN`과 Supabase Site URL/허용 목록을 배포 주소로 맞춤
5. 운영 URL에서 E2E 점검 → `4_FINAL_CHECKLIST.md`
- 무료 Render 웹 서비스는 유휴 후 첫 요청이 느리다. (UI에 로딩 상태 표시)

## 14. 결정 대기 목록
없음 (모두 확정).

**확정된 결정:** 언어는 JavaScript. 비밀번호 정책은 8자 이상 + 영문 대문자·소문자 + 숫자. Supabase CLI는 `db/`를 작업 폴더로 지정(`--workdir db`)해 `db/supabase/` 구조로 사용. 로컬 단계는 SQLite 파일 + 개발용 가짜 인증, 이후 Supabase로 전환 (데이터 계층 + `DB_MODE`/`AUTH_MODE`).
