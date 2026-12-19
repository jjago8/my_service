// 자동 생성 파일 (scripts/gen-mocks.mjs, 원본 db/seed.json). 직접 수정하지 않는다.
export const bodyParts = [
  {
    "id": 1,
    "name": "목",
    "sort_order": 1
  },
  {
    "id": 2,
    "name": "어깨",
    "sort_order": 2
  },
  {
    "id": 3,
    "name": "가슴",
    "sort_order": 3
  },
  {
    "id": 4,
    "name": "등",
    "sort_order": 4
  },
  {
    "id": 5,
    "name": "허리",
    "sort_order": 5
  },
  {
    "id": 6,
    "name": "엉덩이",
    "sort_order": 6
  },
  {
    "id": 7,
    "name": "허벅지",
    "sort_order": 7
  },
  {
    "id": 8,
    "name": "종아리",
    "sort_order": 8
  },
  {
    "id": 9,
    "name": "발",
    "sort_order": 9
  },
  {
    "id": 10,
    "name": "팔",
    "sort_order": 10
  }
];
export const stretches = [
  {
    "id": 1,
    "body_part_id": 1,
    "name": "목 옆으로 기울이기",
    "description": "목 옆쪽 근육을 부드럽게 늘려 뻐근함을 풀어 줍니다.",
    "steps": [
      "의자에 허리를 펴고 앉아 어깨 힘을 뺍니다.",
      "오른손으로 앉은 의자 옆면을 잡아 어깨가 올라가지 않게 합니다.",
      "왼손을 머리 오른쪽에 가볍게 얹고 머리를 왼쪽으로 천천히 기울입니다.",
      "목 오른쪽이 당겨지는 느낌에서 멈추고 호흡하며 유지합니다.",
      "천천히 원래 자세로 돌아온 뒤 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "손으로 머리를 세게 당기지 마세요. 팔이 저리거나 어지러우면 즉시 중단하세요.",
    "image_url": "/images/neck-side-tilt.svg",
    "image_alt": "의자에 앉아 머리를 한쪽으로 기울여 목 옆쪽을 늘리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 2,
    "body_part_id": 1,
    "name": "턱 당기기 + 날개뼈 모으기",
    "description": "앞으로 나온 목(거북목)과 굽은 어깨 자세를 바로잡는 데 도움이 되는 가벼운 동작입니다. 턱을 당겨 목을 정렬하고, 날개뼈를 모아 등 윗부분을 함께 움직입니다.",
    "steps": [
      "허리를 펴고 앉거나 벽에 등을 대고 섭니다.",
      "시선은 정면에 두고 어깨 힘을 뺍니다.",
      "턱을 위아래로 들지 않고 수평으로 뒤로 당겨 이중턱을 만들듯 합니다.",
      "턱을 당긴 상태에서 양쪽 날개뼈(어깨뼈)를 뒤쪽 등 가운데로 서로 모으듯 가볍게 끌어당깁니다. 어깨가 올라가거나 앞으로 말리지 않게 합니다.",
      "목 뒤가 길어지고 등 윗부분이 모이는 느낌으로 5초 유지한 뒤 힘을 뺍니다."
    ],
    "duration_label": "5초 유지 x 10회",
    "cautions": "고개를 숙이거나 들지 않도록 주의하세요. 어깨를 귀 쪽으로 으쓱 올리거나 허리를 젖히지 마세요. 통증이 생기면 범위를 줄이거나 중단하세요.",
    "image_url": "/images/neck-chin-tuck.svg",
    "image_alt": "턱을 수평으로 뒤로 당기고 양 날개뼈를 뒤로 모으는 옆모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 3,
    "body_part_id": 1,
    "name": "목 뒤 숙이기",
    "description": "목 뒤쪽과 어깨 윗부분을 부드럽게 늘립니다.",
    "steps": [
      "허리를 펴고 앉아 어깨 힘을 뺍니다.",
      "양손을 깍지 껴 뒤통수에 가볍게 얹습니다.",
      "손의 무게만으로 턱을 가슴 쪽으로 천천히 숙입니다.",
      "목 뒤가 당겨지면 멈추고 호흡하며 유지합니다.",
      "손을 풀고 천천히 고개를 듭니다."
    ],
    "duration_label": "20초 x 2회",
    "cautions": "손으로 힘주어 누르지 마세요. 어지럽거나 팔이 저리면 중단하세요.",
    "image_url": "/images/neck-forward-bend.svg",
    "image_alt": "깍지 낀 손을 뒤통수에 얹고 고개를 숙이는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 4,
    "body_part_id": 2,
    "name": "팔 가로질러 당기기",
    "description": "어깨 뒤쪽 근육을 늘려 줍니다.",
    "steps": [
      "서거나 앉아 허리를 폅니다.",
      "오른팔을 가슴 앞으로 쭉 뻗어 왼쪽으로 가로지릅니다.",
      "왼팔로 오른팔 팔꿈치 윗부분을 받쳐 몸 쪽으로 당깁니다.",
      "고개는 팔을 당기는 방향의 반대쪽(오른팔이면 오른쪽)으로 천천히 돌려 시선을 둡니다.",
      "어깨가 올라가지 않게 하며 호흡하고 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "팔꿈치 관절을 직접 세게 누르지 마세요. 고개를 돌릴 때 목이 불편하면 정면을 보고 하세요. 어깨 앞쪽에 찌르는 통증이 있으면 중단하세요.",
    "image_url": "/images/shoulder-cross-arm.svg",
    "image_alt": "한쪽 팔을 가슴 앞으로 가로질러 반대 팔로 당기는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 5,
    "body_part_id": 2,
    "name": "어깨 으쓱 돌리기",
    "description": "어깨와 승모근의 긴장을 풀어 줍니다.",
    "steps": [
      "편하게 서거나 앉아 팔을 내립니다.",
      "숨을 들이마시며 양 어깨를 귀 쪽으로 으쓱 올립니다.",
      "어깨를 뒤로 크게 돌리며 숨을 내쉽니다.",
      "같은 횟수만큼 반대 방향(앞으로)으로도 돌립니다."
    ],
    "duration_label": "각 방향 10회",
    "cautions": "빠르게 반동을 주지 말고 천천히 하세요. 어깨에서 걸리는 소리와 함께 통증이 있으면 중단하세요.",
    "image_url": "/images/shoulder-shrug-roll.svg",
    "image_alt": "양 어깨를 위로 올렸다가 뒤로 돌리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 6,
    "body_part_id": 2,
    "name": "머리 위 팔꿈치 당기기",
    "description": "어깨 뒤쪽과 팔 뒤쪽(삼두근)을 늘립니다.",
    "steps": [
      "허리를 펴고 섭니다.",
      "오른팔을 올려 팔꿈치를 굽히고 손을 등 쪽으로 내립니다.",
      "왼손으로 오른쪽 팔꿈치를 잡아 머리 쪽으로 부드럽게 당깁니다.",
      "허리가 젖혀지지 않게 배에 힘을 주고 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "팔꿈치를 억지로 당기지 마세요. 어깨에 날카로운 통증이 있으면 중단하세요.",
    "image_url": "/images/shoulder-overhead-triceps.svg",
    "image_alt": "한 팔을 머리 뒤로 굽히고 반대 손으로 팔꿈치를 당기는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 7,
    "body_part_id": 3,
    "name": "문틀 가슴 늘리기",
    "description": "굽은 어깨의 원인이 되는 가슴 앞쪽 근육을 늘립니다.",
    "steps": [
      "문틀 안쪽에 서서 양팔을 어깨 높이로 들고 팔꿈치를 90도로 굽혀 문틀에 댑니다.",
      "한 발을 앞으로 내딛습니다.",
      "가슴을 앞으로 부드럽게 밀어 가슴 앞쪽이 당겨지는 느낌을 만듭니다.",
      "허리를 과하게 젖히지 않고 호흡하며 유지합니다."
    ],
    "duration_label": "20초 x 3회",
    "cautions": "어깨 앞쪽이 아프거나 팔이 저리면 팔 높이를 낮추고, 그래도 불편하면 중단하세요.",
    "image_url": "/images/chest-doorway.svg",
    "image_alt": "문틀에 양 팔을 대고 한 발 앞으로 내딛어 가슴을 늘리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 8,
    "body_part_id": 3,
    "name": "등 뒤로 깍지 끼고 펴기",
    "description": "가슴과 어깨 앞쪽을 열어 줍니다.",
    "steps": [
      "허리를 펴고 서서 두 손을 엉덩이 뒤에서 깍지 낍니다.",
      "팔꿈치를 펴고 어깨뼈를 서로 모으듯 가슴을 엽니다.",
      "깍지 낀 손을 바닥 쪽으로 살짝 내려 늘림을 더합니다.",
      "고개는 바로 하고 호흡하며 유지합니다."
    ],
    "duration_label": "20초 x 3회",
    "cautions": "허리를 젖히지 말고 배에 힘을 주세요. 깍지가 어려우면 수건을 잡고 하세요.",
    "image_url": "/images/chest-clasp-back.svg",
    "image_alt": "등 뒤에서 깍지를 끼고 가슴을 펴는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 9,
    "body_part_id": 3,
    "name": "머리 뒤 깍지 흉곽 호흡 스트레칭",
    "description": "의자에 앉거나 서서 어디서든 할 수 있는 동작입니다. 깊은 호흡으로 갈비뼈(흉곽)를 넓혀 가슴 앞쪽과 옆구리를 늘립니다.",
    "steps": [
      "허리를 펴고 앉거나 서서 어깨 힘을 뺍니다.",
      "양손을 깍지 껴 뒤통수에 가볍게 얹고 팔꿈치를 양옆으로 벌립니다.",
      "코로 숨을 깊게 들이마시며 갈비뼈가 사방으로 넓어지고 가슴이 열리도록 팔꿈치를 뒤로 살짝 엽니다.",
      "입으로 천천히 숨을 내쉬며 힘을 빼고 팔꿈치를 앞쪽으로 편하게 모읍니다.",
      "같은 방식으로 호흡을 반복합니다."
    ],
    "duration_label": "깊은 호흡 5회 x 2세트",
    "cautions": "손으로 머리나 목을 당기지 마세요. 허리를 과하게 젖히지 말고 배에 힘을 주세요. 어지러우면 호흡을 평소대로 돌리고 중단하세요. 어깨나 목에 통증이 있으면 중단하세요.",
    "image_url": "/images/chest-hands-behind-head-breathing.svg",
    "image_alt": "양손을 머리 뒤에서 깍지 끼고 팔꿈치를 벌려 가슴을 여는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 10,
    "body_part_id": 4,
    "name": "고양이-낙타 자세",
    "description": "척추를 부드럽게 움직여 등 전체의 뻣뻣함을 풀어 줍니다.",
    "steps": [
      "손은 어깨 아래, 무릎은 엉덩이 아래에 오도록 네 발로 엎드립니다.",
      "숨을 내쉬며 배를 보고 등을 둥글게 말아 올립니다.",
      "숨을 들이마시며 가슴을 열고 등을 부드럽게 내립니다.",
      "천천히 반복합니다."
    ],
    "duration_label": "10회 반복",
    "cautions": "무릎이 불편하면 매트나 수건을 깔고 하세요. 허리에 통증이 생기면 움직임 범위를 줄이세요.",
    "image_url": "/images/back-cat-cow.svg",
    "image_alt": "네 발로 엎드려 등을 둥글게 말아 올린 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 11,
    "body_part_id": 4,
    "name": "깍지 끼고 등 말기",
    "description": "의자에 앉거나 서서 할 수 있는 동작입니다. 깍지 낀 손을 앞으로 밀며 등 윗부분을 둥글게 말아 날개뼈 사이의 뻣뻣함을 풀어 줍니다.",
    "steps": [
      "허리를 펴고 앉거나 서서 양손을 가슴 앞에서 깍지 낍니다.",
      "팔을 어깨 높이로 앞으로 뻗고 손바닥이 바깥을 향하게 뒤집습니다.",
      "숨을 내쉬며 깍지 낀 손을 앞으로 멀리 밀고, 턱을 가볍게 당기며 등 윗부분(날개뼈 사이)을 둥글게 뒤로 밀어 냅니다.",
      "날개뼈가 양옆으로 벌어지며 등이 늘어나는 느낌에서 호흡하며 유지합니다.",
      "숨을 들이마시며 천천히 팔을 풀고 처음 자세로 돌아옵니다."
    ],
    "duration_label": "20초 x 3회",
    "cautions": "허리를 말지 말고 등 윗부분이 말리도록 하세요. 어깨가 귀 쪽으로 올라가지 않게 하세요. 어깨나 손목에 통증이 있으면 중단하세요.",
    "image_url": "/images/back-clasp-round.svg",
    "image_alt": "양손을 깍지 끼고 앞으로 밀며 등 윗부분을 둥글게 만 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 12,
    "body_part_id": 4,
    "name": "앉아서 상체 비틀기",
    "description": "등 중간 부위의 회전 움직임을 되찾아 줍니다.",
    "steps": [
      "의자에 허리를 펴고 앉아 발을 바닥에 둡니다.",
      "오른손을 왼쪽 무릎 바깥에 얹고 왼손은 의자 등받이나 뒤쪽에 둡니다.",
      "숨을 들이마시며 키를 키우고, 내쉬며 상체를 왼쪽으로 돌립니다.",
      "골반은 정면을 유지하고 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "허리를 꺾듯 비틀지 말고 가슴 높이에서 돌리세요. 허리에 찌르는 통증이 있으면 중단하세요.",
    "image_url": "/images/back-seated-twist.svg",
    "image_alt": "의자에 앉아 상체를 한쪽으로 비트는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 13,
    "body_part_id": 5,
    "name": "무릎 당겨 안기",
    "description": "허리 아래쪽과 엉덩이를 부드럽게 늘립니다.",
    "steps": [
      "바닥에 등을 대고 눕습니다.",
      "한쪽 무릎을 가슴 쪽으로 당겨 두 손으로 감쌉니다.",
      "반대쪽 다리는 편하게 펴거나 무릎을 세웁니다.",
      "허리가 바닥에서 크게 뜨지 않게 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "무릎 관절에 통증이 있으면 무릎 뒤쪽 허벅지를 잡으세요. 허리 통증이 심해지면 중단하세요.",
    "image_url": "/images/waist-knee-to-chest.svg",
    "image_alt": "누워서 한쪽 무릎을 가슴으로 끌어안은 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 14,
    "body_part_id": 5,
    "name": "누워서 무릎 옆으로 넘기기",
    "description": "허리와 옆구리를 부드럽게 비틀어 풀어 줍니다.",
    "steps": [
      "등을 대고 누워 양 무릎을 세우고 팔은 옆으로 벌립니다.",
      "양 무릎을 붙인 채 천천히 오른쪽으로 넘깁니다.",
      "어깨는 바닥에 붙인 채 호흡하며 유지합니다.",
      "천천히 돌아와 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "무릎이 바닥에 닿지 않아도 괜찮습니다. 통증 없는 범위까지만 넘기세요.",
    "image_url": "/images/waist-lying-twist.svg",
    "image_alt": "누워서 양 무릎을 한쪽 바닥으로 넘긴 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 15,
    "body_part_id": 5,
    "name": "엎드려 상체 들기",
    "description": "허리 앞쪽을 열고 허리 근육을 부드럽게 움직입니다.",
    "steps": [
      "바닥에 엎드려 양 팔꿈치를 어깨 아래에 둡니다.",
      "숨을 내쉬며 가슴을 천천히 들어 올립니다.",
      "골반과 다리는 바닥에 편하게 둡니다.",
      "통증 없이 편한 높이에서 호흡하며 유지한 뒤 내려옵니다."
    ],
    "duration_label": "10초 x 5회",
    "cautions": "허리가 아프거나 저린 느낌이 있으면 즉시 중단하세요. 팔꿈치로 높이를 낮추어 시작하세요.",
    "image_url": "/images/waist-prone-press.svg",
    "image_alt": "엎드려 팔꿈치로 상체를 살짝 들어 올린 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 16,
    "body_part_id": 6,
    "name": "누워서 4자 스트레칭",
    "description": "엉덩이 깊은 곳(이상근 등)을 늘려 뻐근함을 풀어 줍니다.",
    "steps": [
      "등을 대고 누워 양 무릎을 세웁니다.",
      "오른쪽 발목을 왼쪽 무릎 위에 올려 숫자 4 모양을 만듭니다.",
      "왼쪽 허벅지 뒤를 두 손으로 잡아 가슴 쪽으로 당깁니다.",
      "오른쪽 엉덩이가 당겨지는 느낌에서 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 30초 x 2회",
    "cautions": "무릎을 직접 누르지 마세요. 무릎이나 고관절에 통증이 있으면 중단하세요.",
    "image_url": "/images/hip-figure-four.svg",
    "image_alt": "누워서 한쪽 발목을 반대 무릎에 올려 4자 모양을 만든 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 17,
    "body_part_id": 6,
    "name": "앉아서 4자 스트레칭",
    "description": "사무실에서도 할 수 있는 엉덩이 스트레칭입니다.",
    "steps": [
      "의자 앞쪽에 허리를 펴고 앉습니다.",
      "오른쪽 발목을 왼쪽 무릎 위에 올립니다.",
      "허리를 편 채 상체를 앞으로 기울입니다.",
      "엉덩이 바깥쪽이 당겨지면 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 30초 x 2회",
    "cautions": "등을 둥글게 말지 마세요. 무릎에 통증이 있으면 중단하세요.",
    "image_url": "/images/hip-seated-figure-four.svg",
    "image_alt": "의자에 앉아 한쪽 다리를 반대 무릎에 올리고 상체를 숙인 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 18,
    "body_part_id": 6,
    "name": "비둘기 자세",
    "description": "고관절 바깥쪽과 엉덩이를 깊게 늘립니다.",
    "steps": [
      "네 발로 엎드린 자세에서 오른 무릎을 두 손 사이로 가져옵니다.",
      "오른 발목을 왼쪽 손목 쪽으로 보내 오른 정강이가 몸 앞에서 비스듬히 눕게 하고, 왼 다리는 뒤로 곧게 뻗습니다.",
      "골반을 바닥 쪽으로 낮추고 상체를 세운 채 호흡합니다.",
      "무릎이 접힌 각도로 강도를 조절합니다. 발을 몸 쪽으로 당겨 각도를 작게 하면 쉽고, 정강이를 가로로 눕혀 각도를 크게 하면 더 깊이 늘어납니다.",
      "편안하면 상체를 천천히 앞으로 숙입니다.",
      "천천히 돌아와 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 30초 x 2회",
    "cautions": "무릎에 비틀리는 통증이 있으면 즉시 중단하세요. 골반 아래에 수건을 받쳐 높이를 조절할 수 있습니다.",
    "image_url": "/images/hip-pigeon.svg",
    "image_alt": "한쪽 다리를 앞으로 굽히고 반대 다리를 뒤로 뻗은 비둘기 자세",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 19,
    "body_part_id": 7,
    "name": "서서 허벅지 앞 늘리기",
    "description": "허벅지 앞쪽(대퇴사두근)을 늘려 줍니다.",
    "steps": [
      "벽이나 의자를 한 손으로 잡고 섭니다.",
      "오른 무릎을 굽혀 오른손으로 발목을 잡습니다.",
      "무릎을 아래로 향하게 하고 엉덩이 쪽으로 부드럽게 당깁니다.",
      "허리가 젖혀지지 않게 배에 힘을 주고 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "무릎 통증이 있으면 당기는 정도를 줄이세요. 균형이 불안하면 벽을 잡고 하세요.",
    "image_url": "/images/leg-quad-standing.svg",
    "image_alt": "서서 한쪽 발목을 잡아 엉덩이 쪽으로 당기는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 20,
    "body_part_id": 7,
    "name": "앉아서 허벅지 뒤 늘리기",
    "description": "허벅지 뒤쪽(햄스트링)을 늘려 줍니다.",
    "steps": [
      "의자 끝에 앉아 오른 다리를 앞으로 뻗고 발꿈치를 바닥에 둡니다.",
      "발끝은 위로 향하게 하고 왼 다리는 90도로 굽힙니다.",
      "등을 편 채 고관절에서부터 상체를 앞으로 기울입니다.",
      "허벅지 뒤가 당겨지면 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "등을 둥글게 말지 마세요. 무릎 뒤가 아프면 무릎을 조금 굽히세요.",
    "image_url": "/images/leg-hamstring-seated.svg",
    "image_alt": "의자에 앉아 한쪽 다리를 뻗고 상체를 앞으로 기울인 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 21,
    "body_part_id": 7,
    "name": "앉아서 허벅지 안쪽 늘리기",
    "description": "의자에 앉아서 할 수 있는 동작으로, 허벅지 안쪽(내전근)을 늘려 줍니다.",
    "steps": [
      "의자 앞쪽에 허리를 펴고 앉아 다리를 어깨보다 넓게 벌립니다.",
      "발끝은 바깥쪽을 향하게 하고 무릎도 발끝과 같은 방향을 향하게 합니다.",
      "양손을 무릎 안쪽에 얹고 허리를 편 채 상체를 앞으로 살짝 기울입니다.",
      "팔로 무릎을 부드럽게 바깥으로 밀어 허벅지 안쪽이 당겨지면 호흡하며 유지합니다.",
      "천천히 상체를 세우고 다리를 모읍니다."
    ],
    "duration_label": "20초 x 3회",
    "cautions": "무릎을 억지로 밀지 마세요. 무릎이나 사타구니에 찌르는 통증이 있으면 다리 벌림을 줄이거나 중단하세요.",
    "image_url": "/images/thigh-inner-seated.svg",
    "image_alt": "의자에 앉아 다리를 넓게 벌리고 양손으로 무릎 안쪽을 밀어 허벅지 안쪽을 늘리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 22,
    "body_part_id": 8,
    "name": "벽 밀며 종아리 늘리기",
    "description": "종아리 근육을 늘려 다리 피로를 풀어 줍니다.",
    "steps": [
      "벽을 마주 보고 서서 양손을 가슴 높이로 벽에 짚습니다.",
      "오른 다리를 뒤로 한 걸음 뻗고 앞 무릎은 굽힙니다.",
      "뒤꿈치를 바닥에 붙인 채 몸을 벽 쪽으로 기울입니다.",
      "뒤 종아리가 당겨지면 호흡하며 유지합니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "한쪽 30초 x 2회",
    "cautions": "뒤꿈치가 뜨지 않게 하세요. 아킬레스건 부위에 통증이 있으면 중단하세요.",
    "image_url": "/images/leg-calf-wall.svg",
    "image_alt": "벽에 손을 짚고 한 다리를 뒤로 뻗어 종아리를 늘리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 23,
    "body_part_id": 8,
    "name": "앉아서 종아리 늘리기",
    "description": "의자나 바닥에 앉아 발끝을 몸 쪽으로 당겨 종아리를 늘립니다. 손으로 발끝을 잡거나, 손이 닿지 않으면 수건을 사용합니다.",
    "steps": [
      "의자 끝에 앉거나 바닥에 앉아 오른 다리를 앞으로 뻗고 발꿈치를 바닥에 둡니다.",
      "손이 발끝에 닿으면 양손으로 발가락 쪽을 잡습니다. 닿지 않으면 수건을 발바닥(발가락 아래쪽)에 걸고 양손으로 수건 끝을 잡습니다.",
      "무릎을 곧게 편 채 발끝을 몸 쪽으로 천천히 당깁니다.",
      "종아리가 당겨지면 호흡하며 유지합니다.",
      "천천히 풀고 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 30초 x 2회",
    "cautions": "무릎 뒤가 아프면 무릎을 살짝 굽히세요. 급하게 당기지 말고, 발목이나 아킬레스건에 통증이 있으면 중단하세요.",
    "image_url": "/images/calf-seated-stretch.svg",
    "image_alt": "앉아서 한쪽 다리를 뻗고 양손으로 발끝을 몸 쪽으로 당기는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 24,
    "body_part_id": 8,
    "name": "서서 정강이 앞쪽 늘리기",
    "description": "발등과 발끝을 바닥에 대고 눌러 정강이 앞쪽(전경골근)을 늘립니다.",
    "steps": [
      "벽이나 의자를 한 손으로 잡고 바르게 섭니다.",
      "오른발을 뒤로 빼서 발가락 윗면(발등)이 바닥에 닿도록 발끝을 접어 둡니다.",
      "왼 무릎을 살짝 굽히며 오른 무릎을 앞쪽으로 가볍게 밀어 정강이 앞쪽이 당겨지게 합니다.",
      "허리를 펴고 호흡하며 유지합니다.",
      "발을 바꿔 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "체중을 과하게 싣지 마세요. 발등이나 발목, 정강이에 통증이 있으면 중단하세요. 균형이 불안하면 벽을 잡고 하세요.",
    "image_url": "/images/calf-shin-standing.svg",
    "image_alt": "벽을 잡고 서서 한쪽 발등을 바닥에 대고 정강이 앞쪽을 늘리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 25,
    "body_part_id": 9,
    "name": "앉아서 발바닥 늘리기",
    "description": "의자에 앉아 발가락을 젖혀 발바닥 아치(족저근막)를 늘립니다. 오래 서 있거나 걸은 뒤에 좋습니다.",
    "steps": [
      "의자에 허리를 펴고 앉아 오른발을 왼쪽 무릎 위에 올립니다.",
      "오른손으로 오른 발가락 전체를 잡습니다.",
      "발가락을 정강이 쪽으로 천천히 젖혀 발바닥이 당겨지게 합니다.",
      "왼손 엄지로 발바닥 아치 부분을 가볍게 눌러 늘어난 정도를 확인합니다.",
      "호흡하며 유지한 뒤 천천히 풀고 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 3회",
    "cautions": "발가락을 급하게 꺾지 마세요. 발뒤꿈치나 아치에 찌르는 통증이 있으면 중단하세요. 아침 첫걸음에 뒤꿈치가 심하게 아프면 전문가와 상담하세요.",
    "image_url": "/images/foot-sole-seated.svg",
    "image_alt": "의자에 앉아 한 발을 반대 무릎에 올리고 손으로 발가락을 젖히는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 26,
    "body_part_id": 9,
    "name": "서서 발가락 젖혀 발바닥 늘리기",
    "description": "서서 발가락을 바닥에 대고 젖혀 발바닥 아치와 발가락 쪽 근막을 늘립니다.",
    "steps": [
      "벽이나 의자를 한 손으로 잡고 바르게 섭니다.",
      "오른발을 한 걸음 뒤로 빼고 뒤꿈치를 들어 발가락 끝을 바닥에 댑니다. 발가락이 위로 젖혀지게 합니다.",
      "체중을 앞쪽 다리에 두고 뒤쪽 발에는 가볍게만 싣습니다.",
      "발바닥 아치가 당겨지면 호흡하며 유지합니다.",
      "발을 바꿔 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "체중을 과하게 싣지 마세요. 발가락이나 발바닥에 찌르는 통증이 있으면 중단하세요. 균형이 불안하면 벽을 잡고 하세요.",
    "image_url": "/images/foot-sole-standing.svg",
    "image_alt": "벽을 잡고 서서 한쪽 발의 발가락 끝을 바닥에 대고 뒤꿈치를 든 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 27,
    "body_part_id": 9,
    "name": "앉아서 발목 돌리기",
    "description": "발목 관절을 부드럽게 풀어 뻣뻣함을 줄이고 움직임 범위를 넓힙니다.",
    "steps": [
      "의자에 허리를 펴고 앉아 오른발을 바닥에서 살짝 들어 앞으로 뻗습니다.",
      "발끝으로 큰 원을 그리듯 발목을 천천히 시계 방향으로 돌립니다.",
      "무릎과 다리는 움직이지 않고 발목만 움직입니다.",
      "같은 횟수만큼 반시계 방향으로도 돌립니다.",
      "반대쪽도 합니다."
    ],
    "duration_label": "각 방향 10회 x 한쪽 1세트",
    "cautions": "반동을 주지 말고 천천히 하세요. 발목에 통증이 있거나 삐었던 부위가 불안하면 범위를 줄이거나 중단하세요.",
    "image_url": "/images/ankle-rotation-seated.svg",
    "image_alt": "의자에 앉아 한쪽 발을 들고 발끝으로 원을 그리며 발목을 돌리는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  },
  {
    "id": 28,
    "body_part_id": 10,
    "name": "앉아서 손목 안쪽(손바닥 쪽) 늘리기",
    "description": "키보드나 스마트폰을 많이 쓸 때 뻐근해지는 아래팔 안쪽을 부드럽게 늘립니다.",
    "steps": [
      "의자에 허리를 펴고 앉아 한쪽 팔을 어깨 높이로 앞으로 뻗습니다.",
      "손바닥이 앞을 향하게 하고 손끝이 위를 향하도록 손목을 젖힙니다.",
      "반대 손으로 손가락을 몸 쪽으로 가볍게 당깁니다. 팔꿈치는 편안하게 폅니다.",
      "아래팔 안쪽이 당겨지는 느낌에서 멈추고 호흡하며 유지합니다.",
      "천천히 풀고 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "손목이나 손가락이 저리면 즉시 중단하세요. 아프게 당기지 마세요.",
    "image_url": "/images/arm-wrist-inner.svg",
    "image_alt": "의자에 앉아 팔을 앞으로 뻗고 반대 손으로 손가락을 몸 쪽으로 당기는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 1
  },
  {
    "id": 29,
    "body_part_id": 10,
    "name": "앉아서 손목 바깥쪽(손등 쪽) 늘리기",
    "description": "마우스 사용으로 피로해지기 쉬운 아래팔 바깥쪽을 늘립니다.",
    "steps": [
      "한쪽 팔을 앞으로 뻗고 손등이 위를 향하게 합니다.",
      "손끝이 아래를 향하도록 손목을 아래로 꺾습니다.",
      "반대 손으로 손등을 몸 쪽으로 가볍게 눌러 줍니다.",
      "아래팔 바깥쪽이 당겨지는 느낌에서 멈추고 호흡하며 유지합니다.",
      "천천히 풀고 반대쪽도 합니다."
    ],
    "duration_label": "한쪽 20초 x 2회",
    "cautions": "팔꿈치 바깥쪽에 통증이 있으면 하지 마세요. 손목이나 손가락이 저리면 즉시 중단하세요.",
    "image_url": "/images/arm-wrist-outer.svg",
    "image_alt": "의자에 앉아 팔을 앞으로 뻗고 손목을 아래로 꺾어 반대 손으로 손등을 누르는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 2
  },
  {
    "id": 30,
    "body_part_id": 10,
    "name": "손목과 손가락 풀기",
    "description": "오래 타이핑한 뒤 손목과 손가락의 긴장을 풀어 주는 가벼운 동작입니다.",
    "steps": [
      "의자에 앉아 양 팔꿈치를 가볍게 굽히고 두 손을 앞에 둡니다.",
      "주먹을 가볍게 쥐었다가 손가락을 활짝 펴는 동작을 5회 반복합니다.",
      "주먹을 쥔 채 손목을 안쪽으로 5회, 바깥쪽으로 5회 천천히 돌립니다.",
      "마지막으로 두 손을 가볍게 털어 줍니다."
    ],
    "duration_label": "1세트 약 30초 x 2회",
    "cautions": "통증이 느껴지면 범위를 줄이거나 중단하세요.",
    "image_url": "/images/arm-wrist-finger-release.svg",
    "image_alt": "양팔을 굽혀 앞에 두고 손목을 돌리며 손가락을 폈다 쥐는 모습",
    "image_credit": "자체 제작 선 그림(SVG)",
    "sort_order": 3
  }
];
export const relations = [
  {
    "body_part_id": 1,
    "related_body_part_id": 2,
    "reason": "목 옆에서 어깨 위로 이어지는 근육(승모근 윗부분, 견갑거근)이 굳으면 목을 아래로 잡아당겨 뻐근해져요. 어깨 위쪽을 함께 풀어 주면 목의 당김이 줄어들 수 있어요.",
    "image_url": "/images/related/neck-shoulder-back.svg",
    "image_alt": "뒷모습에서 목과 어깨를 잇는 근육: 승모근 윗부분과 견갑거근 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 1,
    "related_body_part_id": 3,
    "reason": "가슴 앞쪽 근육이 짧아지면 어깨가 말리고 고개가 앞으로 나와, 목 뒤 근육이 계속 늘어난 채 버텨야 해요. 가슴을 열어 주면 목의 부담이 줄어들 수 있어요.",
    "image_url": "/images/related/chest-front.svg",
    "image_alt": "앞모습에서 가슴 앞쪽 근육: 대흉근과 소흉근 위치",
    "sort_order": 2
  },
  {
    "body_part_id": 1,
    "related_body_part_id": 4,
    "reason": "목에서 날개뼈로 이어지는 근육(견갑거근, 능형근)이 굳으면 목 뒤와 어깨 안쪽까지 당겨져요. 날개뼈 주변을 풀어 주면 목 뒤 뻐근함이 덜할 수 있어요.",
    "image_url": "/images/related/neck-back-muscles.svg",
    "image_alt": "뒷모습에서 목과 날개뼈를 잇는 근육: 승모근, 견갑거근, 소능형근, 대능형근, 광배근 위치",
    "sort_order": 3
  },
  {
    "body_part_id": 2,
    "related_body_part_id": 3,
    "reason": "가슴 앞쪽 근육(대흉근)이 짧아지면 어깨가 안쪽으로 말려 어깨 앞쪽이 눌리고 뻐근해져요. 가슴을 열어 주면 어깨가 제자리로 돌아오기 쉬워져요.",
    "image_url": "/images/related/chest-front.svg",
    "image_alt": "앞모습에서 가슴 앞쪽 근육: 대흉근과 소흉근 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 2,
    "related_body_part_id": 4,
    "reason": "날개뼈를 잡아 주는 등 근육이 굳거나 늘어난 채로 있으면 어깨 움직임이 불편해져요. 날개뼈 주변을 풀어 주면 팔을 들 때 편해질 수 있어요.",
    "image_url": "/images/related/scapula-back.svg",
    "image_alt": "뒷모습에서 날개뼈를 잡아 주는 근육: 승모근 중·하부와 능형근 위치",
    "sort_order": 2
  },
  {
    "body_part_id": 2,
    "related_body_part_id": 10,
    "reason": "팔을 움직이는 여러 근육이 어깨에서 시작해 팔로 이어져요. 팔 근육이 굳으면 어깨 쪽 당김으로 느껴질 수 있어 함께 풀어 주면 좋아요.",
    "image_url": "/images/related/arm-shoulder-back.svg",
    "image_alt": "뒷모습에서 어깨에서 팔로 이어지는 근육: 삼각근과 상완삼두근 위치",
    "sort_order": 3
  },
  {
    "body_part_id": 3,
    "related_body_part_id": 4,
    "reason": "윗등이 굽어 있으면 어깨가 말리면서 가슴 앞쪽이 짧아진 채로 굳어요. 윗등과 날개뼈 주변을 풀어 펴 주면 가슴이 열리기 쉬워져요.",
    "image_url": "/images/related/scapula-back.svg",
    "image_alt": "뒷모습에서 날개뼈를 잡아 주는 근육: 승모근 중·하부와 능형근 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 4,
    "related_body_part_id": 2,
    "reason": "어깨가 앞으로 말리면 날개뼈가 벌어진 채 등 근육이 계속 늘어나 피로해져요. 어깨 앞쪽과 위쪽을 풀어 주면 등 근육의 부담이 줄어들 수 있어요.",
    "image_url": "/images/related/shoulder-front.svg",
    "image_alt": "앞모습에서 어깨 앞쪽과 위쪽 근육: 삼각근과 승모근 윗부분 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 4,
    "related_body_part_id": 5,
    "reason": "등 아랫부분과 허리는 같은 근육(척추를 따라 세로로 이어진 근육)으로 이어져 있어, 허리가 굳으면 등 아래쪽까지 당겨져요. 허리를 함께 풀어 주면 등이 편해질 수 있어요.",
    "image_url": "/images/related/lumbar-back.svg",
    "image_alt": "뒷모습에서 등 아래와 허리를 잇는 근육: 광배근, 척추기립근, 요방형근 위치",
    "sort_order": 2
  },
  {
    "body_part_id": 5,
    "related_body_part_id": 6,
    "reason": "엉덩이 근육과 골반 주변이 굳으면 골반이 한쪽으로 당겨져 허리가 대신 움직이며 부담을 받아요. 엉덩이를 풀어 주면 허리의 부담이 줄어들 수 있어요.",
    "image_url": "/images/related/glute-back.svg",
    "image_alt": "뒷모습에서 허리와 엉덩이: 대둔근, 중둔근, 이상근 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 5,
    "related_body_part_id": 7,
    "reason": "오래 앉으면 허벅지 앞쪽이 짧아져 골반을 앞으로 당기고, 허벅지 뒤쪽이 굳으면 골반을 뒤로 당겨 허리가 뻐근해질 수 있어요. 허벅지 앞뒤를 풀어 주면 골반이 편해져요.",
    "image_url": "/images/related/hip-thigh.svg",
    "image_alt": "허벅지 앞쪽(앞모습: 장요근, 대퇴직근, 대퇴사두근)과 허벅지 뒤쪽(뒷모습: 햄스트링) 근육 위치",
    "sort_order": 2
  },
  {
    "body_part_id": 5,
    "related_body_part_id": 4,
    "reason": "등과 허리는 척추로 이어져 있어, 등이 굳으면 허리가 그만큼 더 움직이며 부담을 받아요. 등을 함께 풀어 주면 허리가 덜 힘들 수 있어요.",
    "image_url": "/images/related/midback-back.svg",
    "image_alt": "뒷모습에서 등과 허리를 잇는 근육: 광배근과 척추기립근 위치",
    "sort_order": 3
  },
  {
    "body_part_id": 6,
    "related_body_part_id": 7,
    "reason": "엉덩이 근육과 허벅지 뒤쪽 근육은 모두 골반 아래쪽 뼈에 붙어 있어, 허벅지 뒤쪽이 굳으면 엉덩이 쪽까지 당겨져요. 허벅지 뒤쪽을 풀어 주면 엉덩이가 편해질 수 있어요.",
    "image_url": "/images/related/glute-hamstring-back.svg",
    "image_alt": "뒷모습에서 엉덩이와 허벅지 뒤쪽: 대둔근, 이상근, 햄스트링 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 7,
    "related_body_part_id": 6,
    "reason": "허벅지 뒤쪽 근육(햄스트링)은 엉덩이 아래 골반 뼈에서 시작해, 엉덩이가 굳으면 함께 당겨져요. 엉덩이를 풀어 주면 허벅지 뒤쪽 당김이 줄어들 수 있어요.",
    "image_url": "/images/related/glute-hamstring-back.svg",
    "image_alt": "뒷모습에서 엉덩이와 허벅지 뒤쪽: 대둔근, 이상근, 햄스트링 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 7,
    "related_body_part_id": 8,
    "reason": "종아리(장딴지) 근육은 무릎 뒤에서 허벅지 뒤쪽 근육과 맞닿아 이어져요. 종아리가 굳으면 무릎을 펴고 허벅지 뒤쪽을 늘릴 때 같이 당겨져 잘 안 늘어날 수 있어요.",
    "image_url": "/images/related/leg-back.svg",
    "image_alt": "뒷모습에서 허벅지 뒤쪽과 종아리 근육: 햄스트링, 비복근, 아킬레스건 위치",
    "sort_order": 2
  },
  {
    "body_part_id": 8,
    "related_body_part_id": 9,
    "reason": "종아리 근육은 아킬레스건을 지나 발바닥 근막과 이어져요. 발바닥과 발가락을 함께 늘려 주면 종아리 뒤쪽 당김이 덜할 수 있어요.",
    "image_url": "/images/related/calf-foot-side.svg",
    "image_alt": "옆모습에서 종아리 근육과 발: 비복근, 아킬레스건, 족저근막(발바닥 근막) 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 8,
    "related_body_part_id": 7,
    "reason": "허벅지 뒤쪽 근육(햄스트링)은 무릎 뒤에서 종아리 근육과 이어져요. 허벅지 뒤쪽이 굳으면 종아리까지 당겨질 수 있어 함께 풀어 주면 좋아요.",
    "image_url": "/images/related/leg-back.svg",
    "image_alt": "뒷모습에서 허벅지 뒤쪽과 종아리 근육: 햄스트링, 비복근, 아킬레스건 위치",
    "sort_order": 2
  },
  {
    "body_part_id": 9,
    "related_body_part_id": 8,
    "reason": "종아리 근육이 아킬레스건으로 발뒤꿈치에 붙고 발바닥 근막과도 이어져요. 종아리가 굳으면 발뒤꿈치와 발바닥이 당겨질 수 있어 종아리를 풀어 주면 발이 편해질 수 있어요.",
    "image_url": "/images/related/calf-foot-side.svg",
    "image_alt": "옆모습에서 종아리 근육과 발: 비복근, 아킬레스건, 족저근막(발바닥 근막) 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 10,
    "related_body_part_id": 2,
    "reason": "팔을 움직이는 근육이 어깨와 날개뼈 주변에서 시작해 이어져요. 어깨와 날개뼈 주변이 굳으면 팔이 뻐근하거나 무거운 느낌이 들 수 있어요.",
    "image_url": "/images/related/shoulder-arm-back.svg",
    "image_alt": "뒷모습에서 어깨와 날개뼈 주변 근육: 삼각근과 극하근 위치",
    "sort_order": 1
  },
  {
    "body_part_id": 10,
    "related_body_part_id": 3,
    "reason": "가슴 앞쪽 근육(대흉근, 소흉근)이 짧아지면 어깨 앞쪽과 팔 안쪽으로 당김이 이어질 수 있어요. 가슴을 열어 주면 팔 쪽 당김이 줄어들 수 있어요.",
    "image_url": "/images/related/chest-front.svg",
    "image_alt": "앞모습에서 가슴 앞쪽 근육: 대흉근과 소흉근 위치",
    "sort_order": 2
  }
];
