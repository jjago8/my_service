# 스트레칭 가이드

신체 부위별 스트레칭 방법을 이미지와 함께 알려주는 웹 앱입니다. 가입한 사용자만 이용할 수 있습니다.

---

## 1. 배포 URL

| 구분 | 주소 |
|---|---|
| 웹 앱 (프론트) | https://stretch-front.onrender.com |
| API (백엔드) | https://stretch-back.onrender.com (상태 확인: `/health`) |

> - Render 무료 플랜을 사용하므로 한동안 접속이 없으면 **첫 요청이 수십 초 느릴 수 있습니다**(콜드 스타트).
> - 현재는 MVP 단계입니다. 이메일 인증·CAPTCHA·요청 제한은 적용되어 있지 않아 불특정 다수에게 공개하기 전에 보완이 필요합니다.

---

## 2. APP 소개

장시간 앉아서 일하거나 운동 후 특정 부위가 뻐근할 때, 바로 따라 할 수 있는 스트레칭을 찾아 주는 앱입니다. 전문 지식 없이도 쓸 수 있도록 쉬운 말과 그림 위주로 구성했습니다.

### 주요 기능
- **회원가입 / 로그인 / 로그아웃** — 이메일 + 비밀번호 (8자 이상, 영문 대·소문자와 숫자 포함). 인증은 Supabase Auth가 담당합니다.
- **접근 제어** — 비로그인 상태에서는 스트레칭 화면과 데이터 API에 접근할 수 없습니다(로그인 화면으로 이동, API는 401).
- **부위 선택** — 사람 몸 그림에서 뻐근한 부위를 눌러 고릅니다(10개 부위). 그림에서 보이지 않는 등은 "등 (뒤쪽)" 칩으로 고릅니다.
- **스트레칭 목록 / 상세** — 부위당 3개의 스트레칭(총 30개). 상세에는 이미지, 설명, 시간·횟수, 따라 하기 단계, 주의사항이 표시됩니다.
- **연관 부위 안내** — 목록 화면에서 "함께 풀어주면 좋은 부위"와 이유를 보여 주고, 누르면 해당 부위로 이동합니다.
- **면책 고지** — 의학적 조언이 아니며 통증이 있으면 중단하고 전문가와 상담하라는 안내를 표시합니다.

### 기술 구성
| 영역 | 사용 기술 |
|---|---|
| 프론트엔드 | React 19, Vite, React Router, Vitest / Testing Library |
| 백엔드 | Node.js, Express, `jose`(JWT 검증), `zod`(입력 검증), `helmet`, `cors` |
| DB · 인증 | Supabase (PostgreSQL + Auth, RLS 적용) — 로컬 개발 시 SQLite + 개발용 인증 |
| 배포 | Render (정적 사이트 + 웹 서비스) |

### 구조와 보안 요약
```
브라우저(React) ──JWT──▶ 백엔드(Express) ──서비스 롤 키──▶ Supabase(DB·Auth)
```
- 프론트는 DB에 직접 접근하지 않고, 모든 `/api/*` 요청은 백엔드가 JWT를 검증합니다.
- 모든 테이블은 RLS를 켜고 anon/authenticated 권한을 회수했습니다. 서비스 롤 키는 백엔드 환경변수에만 있습니다.
- 개발용 인증·로컬 DB는 운영에서 서버 시작 또는 프론트 빌드가 실패하도록 가드가 걸려 있습니다.

---

## 3. APP 사용 방법

> 아래 화면은 로컬 개발 환경에서 캡처한 것이라 상단에 "개발용 인증" 배지가 보입니다. 배포된 앱에는 이 배지가 없습니다.

### 3-1. 로그인
주소창에 배포 URL을 열면 로그인 화면이 나옵니다. 가입한 이메일과 비밀번호를 입력하고 **로그인**을 누릅니다. 로그인하지 않으면 다른 화면은 열리지 않고 이 화면으로 돌아옵니다.

![로그인 화면](docs/screenshots/01-login.png)

### 3-2. 회원가입
계정이 없다면 로그인 화면의 가입 링크로 이동해 이메일과 비밀번호를 입력합니다. 비밀번호는 **8자 이상, 영문 대문자·소문자·숫자**를 모두 포함해야 합니다. 가입이 끝나면 바로 로그인된 상태로 부위 선택 화면이 열립니다. 이미 가입된 이메일이거나 비밀번호가 약하면 안내 문구가 나옵니다.

![회원가입 화면](docs/screenshots/02-signup.png)

### 3-3. 부위 선택
"어느 부위가 뻐근한가요?" 화면에서 몸 그림의 부위(목, 어깨, 가슴, 허리, 엉덩이, 팔, 허벅지, 종아리, 발)를 누릅니다. 몸 그림에서 보이지 않는 **등**은 오른쪽 위의 "등 (뒤쪽)" 칩을 누릅니다. 좌우 대칭 부위는 한쪽만 눌러도 됩니다.

![부위 선택 화면](docs/screenshots/03-home.png)

### 3-4. 스트레칭 목록
선택한 부위의 스트레칭이 이름과 시간·횟수(예: 한쪽 20초 x 2회)와 함께 나열됩니다. 따라 해 보고 싶은 항목을 누르세요. 아래쪽 **함께 풀어주면 좋은 부위** 카드에서 부위 이름을 누르면 그 부위의 목록으로 이동합니다. 맨 위의 "← 부위 목록"으로 돌아갈 수 있습니다.

![스트레칭 목록 화면](docs/screenshots/04-body-part.png)

### 3-5. 스트레칭 상세
이미지로 자세를 확인하고, **따라 하기**의 순서대로 진행합니다. 시간·횟수를 지키고, **주의사항**(노란 상자)을 꼭 읽어 주세요. 통증이나 저림이 있으면 즉시 중단하고 전문가와 상담하세요.

![스트레칭 상세 화면](docs/screenshots/05-stretch.png)

### 3-6. 모바일
스마트폰 브라우저에서도 같은 기능을 쓸 수 있도록 화면 폭에 맞춰 조정됩니다.

![모바일 부위 선택 화면](docs/screenshots/06-mobile-home.png)

### 3-7. 로그아웃
화면 오른쪽 위의 **로그아웃**을 누르면 로그아웃되며, 이후에는 주소를 직접 입력해도 로그인 화면으로 이동합니다.

---

## 4. github 폴더 구조

저장소: `github.com/jjago8/my_service` (배포 브랜치 `mainQ1`)

```
.
├── CLAUDE.md                 # AI 작업 세션용 프로젝트 지침
├── README.md                 # 이 문서
├── package.json              # 루트(Supabase CLI 개발 의존성)
├── .mcp.json                 # MCP 서버 설정 (키는 환경변수 참조만)
├── front/                    # 프론트엔드 (React + Vite)
│   ├── index.html
│   ├── public/images/        # 스트레칭·연관 부위 SVG 이미지
│   ├── scripts/              # 이미지·목 데이터 생성, 빌드 가드 테스트
│   └── src/
│       ├── pages/            # Login, Signup, Home, BodyPart, Stretch, NotFound
│       ├── components/       # BodyMap, Layout, StretchImage, Disclaimer 등
│       ├── auth/             # 인증 어댑터(Supabase / 개발용), 라우트 보호
│       ├── api/              # 백엔드 API 클라이언트
│       ├── mocks/            # 백엔드 없이 개발하기 위한 목 데이터
│       └── __tests__/        # 화면 테스트
├── back/                     # 백엔드 (Express API)
│   ├── src/
│   │   ├── app.js, server.js, config.js
│   │   ├── auth/             # JWT 검증, 개발용 인증, 운영 가드
│   │   └── data/             # 데이터 계층 (SQLite / Supabase)
│   └── test/                 # API·인증·계약 테스트
├── db/                       # 데이터베이스
│   ├── seed.json             # 부위·스트레칭·연관 부위 시드 데이터
│   ├── local-schema.sql      # 로컬 SQLite 스키마
│   ├── scripts/              # 시드 적재·검증 스크립트
│   └── supabase/             # Supabase 설정과 마이그레이션 (RLS 포함)
├── docs/                     # 계획 문서와 결과
│   ├── 1_PRD.md              # 제품 요구사항
│   ├── 2_TECH_SPEC.md        # 기술 명세
│   ├── 3_WORK_UNITS.md       # 작업 단위(WU) 계획과 진행 현황
│   ├── 4_FINAL_CHECKLIST.md  # 최종 점검표
│   ├── handoff/              # WU별 인수인계 문서
│   └── screenshots/          # README용 화면 캡처
└── scripts/
    └── final-check.mjs       # 운영 배포 자동 점검 스크립트
```

### 로컬 실행 (개발용)
Node.js가 필요합니다. 개발 모드는 **개발용 인증과 로컬 SQLite**를 사용하며 운영에서는 막혀 있습니다.

```powershell
# 0) 프로젝트 최상위에서: 로컬 DB(SQLite)에 시드 데이터 적재
node db/scripts/seed-local.mjs

# 백엔드 (back/.env.example 을 back/.env 로 복사한 뒤)
cd back
npm install
npm run dev

# 프론트엔드 (front/.env.example 을 front/.env.local 로 복사한 뒤, 새 터미널에서)
cd front
npm install
npm run dev
```

프론트는 http://localhost:5173 에서 열립니다. 테스트는 각 폴더에서 `npm test`로 실행합니다.
