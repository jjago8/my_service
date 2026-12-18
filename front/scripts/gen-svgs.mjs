// 스트레칭 그림(SVG) 생성기. 사용: node scripts/gen-svgs.mjs → front/public/images/*.svg
// 홀로그램 인체(첫 화면 몸 그림과 같은 스타일). 자세는 "엉덩이 위치 + 몸통 각도 + 팔다리 목표 위치/각도"로 정의하고,
// 8등신에 가까운 고정 비율(머리 ≈ 신장의 1/7.5, 다리 ≈ 신장의 절반)의 뼈대로 계산해 그린다. 이미지 파일명은 db/seed.json의 image_url 기준.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../public/images');
const seed = JSON.parse(readFileSync(resolve(here, '../../db/seed.json'), 'utf8'));

// ---------- 신체 비율 (단위: viewBox 픽셀, 서 있을 때 신장 ≈ 113) ----------
const FLOOR = 142;
const HEAD_R = 7, NECK = 5, TORSO = 35, UP_ARM = 20, FORE = 18, THIGH = 28, SHIN = 27;
const SW = 15; // 어깨 반폭(정면)

// ---------- 소품 ----------
const floor = `<line x1="10" y1="${FLOOR}" x2="190" y2="${FLOOR}" class="prop"/>`;
const chairSide = (x = 64) => // 오른쪽을 보고 앉는 의자(옆모습): 좌판 높이 116
  `<polyline class="prop" points="${x},${FLOOR} ${x},116 ${x + 46},116 ${x + 46},${FLOOR}"/><polyline class="prop" points="${x},116 ${x},68"/>`;
const chairFront = `<polyline class="prop" points="70,${FLOOR} 70,117 130,117 130,${FLOOR}"/>`;
const wall = (x) => `<line x1="${x}" y1="20" x2="${x}" y2="${FLOOR}" class="prop wall"/>`;
const arrow = (d) => `<path d="${d}" class="arrow" marker-end="url(#ah)"/>`;
const ring = (x, y, r = 10) => `<circle cx="${x}" cy="${y}" r="${r}" class="arrow" fill="none" stroke-dasharray="3 3"/>`;
const mat = `<rect x="14" y="24" width="172" height="112" rx="8" class="prop" stroke-dasharray="4 4"/>`;

// ---------- 기하 ----------
const dir = (deg) => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)]; // 0=아래, 90=오른쪽, 180=위
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const norm = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const r1 = (n) => Math.round(n * 10) / 10;
const f = (p) => `${r1(p[0])} ${r1(p[1])}`;
const ellipse = (c, rx, ry) => `M${r1(c[0] - rx)} ${r1(c[1])}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

// 두 관절 IK: 기준점 B에서 목표 T로. bend=±1이 관절(팔꿈치·무릎)이 꺾이는 쪽.
function ik(B, T, L1, L2, bend) {
  const d = sub(T, B); const D = Math.hypot(d[0], d[1]);
  const max = L1 + L2 - 0.01, min = Math.abs(L1 - L2) + 0.5;
  const Dc = Math.min(max, Math.max(min, D));
  const u = D ? [d[0] / D, d[1] / D] : [0, 1];
  const a = (L1 * L1 - L2 * L2 + Dc * Dc) / (2 * Dc);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const mid = add(B, u, a);
  const perp = [-u[1], u[0]];
  return [B, add(mid, perp, bend * h), add(B, u, Dc)];
}
// 각도 지정 팔다리: a=[상,하] 절대각, s=[상,하] 길이 배율(정면에서 허벅지가 짧게 보이는 경우 등)
function fkChain(B, a, L1, L2, s = [1, 1]) {
  const j1 = add(B, dir(a[0]), L1 * s[0]);
  return [B, j1, add(j1, dir(a[1]), L2 * s[1])];
}
const limb = (B, spec, L1, L2) => (spec.to ? ik(B, spec.to, L1, L2, spec.bend ?? 1) : fkChain(B, spec.a ?? spec, L1, L2, spec.s));

// 굵기가 변하는 캡슐(관절 a→b)
function capsule(a, b, ra, rb) {
  const n = norm([-(b[1] - a[1]), b[0] - a[0]]);
  const p1 = add(a, n, ra), p2 = add(b, n, rb), p3 = add(b, n, -rb), p4 = add(a, n, -ra);
  return `M${f(p1)}L${f(p2)}A${rb} ${rb} 0 0 0 ${f(p3)}L${f(p4)}A${ra} ${ra} 0 0 0 ${f(p1)}Z`;
}
const poly = (pts) => `M${pts.map(f).join('L')}Z`;

// ---------- 자세 → 도형 ----------
function build(spec) {
  const view = spec.view ?? 'front'; // front 정면 / side 옆모습 / top 위에서 본 모습
  const face = spec.face ?? 1; // 옆모습에서 바라보는 방향(1 오른쪽, -1 왼쪽)
  const H = spec.hip;
  const t = spec.torso ?? 180;
  const up = dir(t); // 엉덩이 → 목
  const N = add(H, up, TORSO);
  const hd = spec.head ?? t;
  const HC = add(N, dir(hd), NECK + HEAD_R);
  const right = [-up[1], up[0]]; // 몸통 기준 화면 오른쪽
  const fw = [right[0] * face, right[1] * face]; // 옆모습의 앞쪽
  const sw = view === 'side' ? 0 : (spec.sw ?? SW);
  const hw = view === 'side' ? 0 : 6.5;
  const S0 = add(N, up, -3 + (spec.shr ?? 0));
  const shoulder = (i) => add(S0, right, i * sw); // i=-1 화면 왼쪽, +1 화면 오른쪽
  const hipP = (i) => add(H, right, i * hw);
  const arms = spec.arms ?? [[-12, -8], [12, 8]];
  const legs = spec.legs ?? [[-4, -1], [4, 1]];
  const shapes = [];

  const drawLeg = (i, sp) => {
    const [h0, k, an] = limb(hipP(i), sp, THIGH, SHIN);
    shapes.push(capsule(h0, k, 6.4, 4.6), capsule(k, an, 4.6, 3));
    if (view === 'front') { shapes.push(ellipse([an[0] + i * 2.5, an[1] + 3], 4.4, 3)); return; }
    const sd = sub(an, k);
    const fd = dir((Math.atan2(sd[0], sd[1]) * 180) / Math.PI + 90 * face);
    shapes.push(capsule(an, add(an, fd, 8), 3, 2.4));
  };
  const drawArm = (i, sp) => {
    const [s0, e, w] = limb(shoulder(i), sp, UP_ARM, FORE);
    shapes.push(capsule(s0, e, 4.3, 3.3), capsule(e, w, 3.3, 2.4), ellipse(w, 3, 3));
  };

  // 그리는 순서: 먼 쪽 팔다리 → 몸통 → 가까운 쪽 팔다리 → 목·머리
  if (view === 'side') { drawLeg(0, legs[0]); drawArm(0, arms[0]); } else { drawLeg(-1, legs[0]); drawLeg(1, legs[1]); }
  if (view === 'side') {
    const P = (s, w) => add(add(H, up, TORSO * s), fw, w);
    shapes.push(poly([P(0, -7), P(0.2, -6), P(0.55, -5.6), P(0.85, -7.5), P(1, -4), P(1, 4), P(0.85, 8.5), P(0.6, 6.5), P(0.3, 6.5), P(0, 7)]));
  } else {
    const sl = shoulder(-1), sr = shoulder(1);
    const wz = (s, w) => add(add(H, up, TORSO * s), right, w);
    shapes.push(poly([add(sl, right, -2), add(S0, up, 2.5), add(sr, right, 2), wz(0.62, 8.5), wz(0, 10.5), wz(0, -10.5), wz(0.62, -8.5)]));
  }
  if (view !== 'side') { drawArm(-1, arms[0]); drawArm(1, arms[1]); } else { drawArm(1, arms[1]); drawLeg(1, legs[1]); }
  shapes.push(capsule(N, add(N, dir(hd), NECK + 3), 3.4, 3));
  return { shapes, head: { d: ellipse(HC, 6.4, 7.8), cx: r1(HC[0]), cy: r1(HC[1]), rot: r1(180 - hd) } };
}

function render(spec) {
  const { shapes, head } = build(spec);
  const all = shapes.map((d) => `<path d="${d}"/>`).join('') + `<path d="${head.d}" transform="rotate(${head.rot} ${head.cx} ${head.cy})"/>`;
  return [`<g class="hl-out" filter="url(#glow)">${all}</g>`, `<g class="hl-in">${all}</g>`, `<g class="hl-dots">${all}</g>`];
}

// ---------- 자세 정의 ----------
const STAND = [100, 84]; // 서 있을 때 엉덩이 (발목이 바닥에 닿는 높이)
const SIT_SIDE = [80, 110]; // 의자(옆)에 앉을 때 엉덩이
const SIT_FRONT = [100, 110];
const sitSideLegs = [[88, 2], [92, 0]];
const sitFrontLegs = [{ a: [-75, 0], s: [0.35, 1] }, { a: [75, 0], s: [0.35, 1] }];

const P = {
  'neck-side-tilt': () => ({
    props: [chairFront], arrows: [arrow('M78 56 Q106 36 134 50')],
    spec: { view: 'front', hip: SIT_FRONT, head: 154, legs: sitFrontLegs,
      arms: [{ to: [82, 118], bend: 1 }, { to: [112, 56], bend: 1 }] },
  }),
  'neck-chin-tuck': () => ({
    props: [chairSide(64)], arrows: [arrow('M104 62 L88 62')],
    spec: { view: 'side', hip: SIT_SIDE, head: 188, legs: sitSideLegs,
      arms: [{ a: [30, 200] }, { a: [40, 215] }] },
  }),
  'neck-forward-bend': () => ({
    props: [chairSide(64)], arrows: [arrow('M108 56 Q112 72 100 84')],
    spec: { view: 'side', hip: SIT_SIDE, torso: 176, head: 124, legs: sitSideLegs,
      arms: [{ a: [115, 245] }, { a: [120, 245] }] },
  }),
  'shoulder-cross-arm': () => ({
    props: [floor], arrows: [arrow('M64 44 L74 52')],
    spec: { view: 'front', hip: STAND, arms: [{ to: [97, 58], bend: 1 }, { to: [76, 56], bend: 1 }] },
  }),
  'shoulder-shrug-roll': () => ({
    props: [floor], arrows: [arrow('M66 54 Q58 40 70 34'), arrow('M134 54 Q142 40 130 34')],
    spec: { view: 'front', hip: STAND, shr: 4, arms: [[-8, -6], [8, 6]] },
  }),
  'shoulder-overhead-triceps': () => ({
    props: [floor], arrows: [arrow('M122 30 L126 40')],
    spec: { view: 'front', hip: STAND, arms: [{ to: [117, 35], bend: -1 }, { a: [165, 300] }] },
  }),
  'chest-doorway': () => ({
    props: [`<polyline class="prop" points="52,${FLOOR} 52,16 148,16 148,${FLOOR}"/>`, floor], arrows: [arrow('M100 100 L100 112')],
    spec: { view: 'front', hip: STAND, legs: [[-12, -4], [12, 4]],
      arms: [{ to: [56, 34], bend: -1 }, { to: [144, 34], bend: 1 }] },
  }),
  'chest-clasp-back': () => ({
    props: [floor], arrows: [arrow('M116 98 L124 82')],
    spec: { view: 'front', hip: STAND, arms: [{ to: [100, 96], bend: -1 }, { to: [100, 96], bend: 1 }] },
  }),
  'chest-hands-behind-head-breathing': () => ({
    props: [floor], arrows: [arrow('M62 72 L54 78'), arrow('M138 72 L146 78')],
    spec: { view: 'front', hip: STAND, arms: [{ to: [93, 36], bend: -1 }, { to: [107, 36], bend: 1 }] },
  }),
  'back-cat-cow': () => ({
    props: [floor], arrows: [arrow('M72 66 Q92 56 112 66')],
    spec: { view: 'side', hip: [62, 106], torso: 96, head: 60,
      arms: [{ to: [96, 141] }, { to: [100, 141] }],
      legs: [{ a: [-4, 264] }, { a: [4, 264] }] },
  }),
  'back-clasp-round': () => ({
    props: [floor], arrows: [arrow('M156 58 L168 58'), arrow('M84 56 Q78 72 86 88')],
    spec: { view: 'side', hip: STAND, torso: 172, head: 160,
      arms: [{ to: [142, 60] }, { to: [144, 58] }], legs: [[2, 0], [-2, 0]] },
  }),
  'back-seated-twist': () => ({
    props: [chairFront], arrows: [arrow('M122 40 Q138 56 132 74')],
    spec: { view: 'front', hip: SIT_FRONT, sw: 9, head: 192, legs: sitFrontLegs,
      arms: [{ to: [116, 112], bend: 1 }, { to: [124, 88], bend: -1 }] },
  }),
  'waist-knee-to-chest': () => ({
    props: [floor], arrows: [arrow('M104 100 Q94 92 88 100')],
    spec: { view: 'side', hip: [100, 134], torso: 270, face: -1, head: 270,
      arms: [{ to: [78, 118] }, { to: [78, 118] }],
      legs: [{ to: [148, 139], bend: -1 }, { to: [90, 118], bend: 1 }] },
  }),
  'waist-lying-twist': () => ({
    props: [mat], arrows: [arrow('M122 88 Q134 108 154 112')],
    spec: { view: 'top', hip: [112, 80], torso: 270, head: 268,
      arms: [{ to: [66, 130] }, { to: [66, 30] }],
      legs: [{ a: [8, 92] }, { a: [16, 96] }] },
  }),
  'waist-prone-press': () => ({
    props: [floor], arrows: [arrow('M70 84 L70 96')],
    spec: { view: 'side', hip: [132, 136], torso: 236, face: -1, head: 214,
      arms: [{ to: [100, 141] }, { to: [102, 141] }],
      legs: [{ to: [186, 140], bend: -1 }, { to: [188, 140], bend: -1 }] },
  }),
  'hip-figure-four': () => ({
    props: [floor], arrows: [arrow('M122 92 L122 82')],
    spec: { view: 'side', hip: [86, 134], torso: 270, face: -1, head: 270,
      arms: [{ to: [106, 112] }, { to: [108, 114] }],
      legs: [{ to: [122, 138], bend: -1 }, { to: [110, 110], bend: -1 }] },
  }),
  'hip-seated-figure-four': () => ({
    props: [chairSide(64)], arrows: [arrow('M118 78 L112 88')],
    spec: { view: 'side', hip: SIT_SIDE, torso: 162, head: 150,
      arms: [{ to: [106, 96], bend: 1 }, { to: [108, 98], bend: 1 }],
      legs: [{ a: [90, 0] }, { to: [106, 104], bend: -1 }] },
  }),
  'hip-pigeon': () => ({
    props: [floor], arrows: [arrow('M122 72 Q134 86 130 100')],
    spec: { view: 'side', hip: [96, 132], torso: 172, head: 168,
      arms: [{ to: [122, 141] }, { to: [124, 141] }],
      legs: [{ a: [272, 271] }, { a: [66, 276] }] },
  }),
  'leg-quad-standing': () => ({
    props: [floor, wall(148)], arrows: [arrow('M72 104 L78 96')],
    spec: { view: 'side', hip: STAND,
      arms: [{ to: [88, 90], bend: 1 }, { to: [144, 54], bend: 1 }],
      legs: [{ a: [2, 0] }, { to: [86, 88], bend: -1 }] },
  }),
  'leg-hamstring-seated': () => ({
    props: [chairSide(64)], arrows: [arrow('M142 112 L154 112')],
    spec: { view: 'side', hip: SIT_SIDE, torso: 142, head: 130,
      arms: [{ to: [122, 124] }, { to: [126, 126] }],
      legs: [{ a: [90, 0] }, { to: [128, 137], bend: -1 }] },
  }),
  'thigh-inner-seated': () => ({
    props: [chairFront], arrows: [arrow('M62 112 L52 118'), arrow('M138 112 L148 118')],
    spec: { view: 'front', hip: SIT_FRONT,
      legs: [{ a: [-62, 5], s: [0.8, 1] }, { a: [62, -5], s: [0.8, 1] }],
      arms: [{ to: [80, 112], bend: 1 }, { to: [120, 112], bend: -1 }] },
  }),
  'leg-calf-wall': () => ({
    props: [floor, wall(148)], arrows: [arrow('M70 122 L60 132')],
    spec: { view: 'side', hip: [92, 86], torso: 152, head: 150,
      arms: [{ to: [142, 56] }, { to: [144, 58] }],
      legs: [{ to: [60, 139], bend: -1 }, { to: [112, 139], bend: -1 }] },
  }),
  'calf-seated-stretch': () => ({
    props: [floor], arrows: [arrow('M148 104 L158 94')],
    spec: { view: 'side', hip: [58, 135], torso: 162, head: 150,
      arms: [{ to: [116, 124] }, { to: [118, 126] }],
      legs: [{ to: [112, 140], bend: -1 }, { to: [114, 138], bend: -1 }] },
  }),
  'calf-shin-standing': () => ({
    props: [floor, wall(148)], arrows: [arrow('M64 124 L56 134')],
    spec: { view: 'side', hip: STAND, torso: 178,
      arms: [{ to: [142, 54] }, { to: [144, 56] }],
      legs: [{ to: [76, 139], bend: 1 }, { a: [2, 0] }] },
  }),
  'foot-sole-seated': () => ({
    props: [chairSide(64)], arrows: [arrow('M92 82 L86 76')],
    spec: { view: 'side', hip: SIT_SIDE, torso: 166, head: 156,
      arms: [{ to: [112, 98], bend: 1 }, { to: [112, 96], bend: 1 }],
      legs: [{ a: [90, 0] }, { to: [112, 100], bend: -1 }] },
  }),
  'foot-sole-standing': () => ({
    props: [floor, wall(148)], arrows: [arrow('M66 126 L58 134')],
    spec: { view: 'side', hip: STAND,
      arms: [{ to: [142, 54] }, { to: [144, 56] }],
      legs: [{ to: [74, 131], bend: 1 }, { a: [2, 0] }] },
  }),
  'ankle-rotation-seated': () => ({
    props: [chairSide(64)], arrows: [], extra: [ring(136, 96, 12)],
    spec: { view: 'side', hip: SIT_SIDE, torso: 176, head: 176,
      arms: [{ to: [100, 102], bend: 1 }, { to: [102, 104], bend: 1 }],
      legs: [{ a: [90, 0] }, { to: [128, 94], bend: -1 }] },
  }),
  'arm-wrist-inner': () => ({
    props: [chairSide(64)], arrows: [arrow('M132 56 L132 66')],
    spec: { view: 'side', hip: SIT_SIDE, head: 178, legs: sitSideLegs,
      arms: [{ to: [122, 70] }, { to: [118, 76] }] },
  }),
  'arm-wrist-outer': () => ({
    props: [chairSide(64)], arrows: [arrow('M134 88 L134 98')],
    spec: { view: 'side', hip: SIT_SIDE, head: 178, legs: sitSideLegs,
      arms: [{ to: [122, 78] }, { to: [120, 76] }] },
  }),
  'arm-wrist-finger-release': () => ({
    props: [chairFront], arrows: [], extra: [ring(86, 104, 9), ring(114, 104, 9)],
    spec: { view: 'front', hip: SIT_FRONT, legs: sitFrontLegs,
      arms: [{ to: [86, 104], bend: 1 }, { to: [114, 104], bend: -1 }] },
  }),
};

// ---------- 다컷 동작 그림 ----------
// 샘플: frames에 설명에 필요한 만큼의 컷(보통 2~6개, 각 컷은 기본 spec 위에 덮어쓸 값)를 두면 2x2 그림이 된다. 컷마다 arrows/extra를 따로 줄 수 있다.
const FRAMES = {
  'neck-side-tilt': [
    { spec: { head: 180, arms: [{ to: [82, 118], bend: 1 }, { to: [112, 112], bend: 1 }] }, arrows: [] },
    { spec: { head: 166, arms: [{ to: [82, 118], bend: 1 }, { to: [114, 52], bend: 1 }] }, arrows: [arrow('M84 52 Q98 44 110 48')] },
    { spec: { head: 154 }, arrows: [arrow('M78 56 Q106 36 134 50')] },
  ],
  'leg-hamstring-seated': [
    { spec: { torso: 180, head: 180, arms: [{ to: [100, 104] }, { to: [102, 106] }] }, arrows: [] },
    { spec: { torso: 164, head: 160, arms: [{ to: [112, 112] }, { to: [114, 114] }] }, arrows: [arrow('M104 62 Q112 66 114 74')] },
    { spec: { torso: 138, head: 126, arms: [{ to: [126, 126] }, { to: [128, 128] }] }, arrows: [arrow('M142 112 L154 112')], extra: [ring(120, 112, 16)] },
  ],
  'back-cat-cow': [
    { spec: { torso: 90, head: 92 }, arrows: [] },
    { spec: { torso: 80, head: 140 }, arrows: [arrow('M70 96 Q92 112 116 100')] },
    { spec: { torso: 106, head: 36 }, arrows: [arrow('M72 62 Q92 50 112 62')] },
  ],
  // ---- 나머지 스트레칭: 설명에 필요한 컷 수만큼 ----
  'neck-chin-tuck': [
    { spec: { head: 180, arms: [{ to: [102, 106] }, { to: [104, 108] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M104 62 L88 62')] },
  ],
  'neck-forward-bend': [
    { spec: { torso: 180, head: 180, arms: [{ to: [102, 106] }, { to: [104, 108] }] }, arrows: [] },
    { spec: { torso: 178, head: 150, arms: [{ to: [90, 70] }, { to: [92, 72] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M108 56 Q112 72 100 84')] },
  ],
  'shoulder-cross-arm': [
    { spec: { arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: { arms: [[-8, -6], { to: [78, 56], bend: 1 }] }, arrows: [arrow('M122 44 L110 50')] },
    { spec: {}, arrows: [arrow('M64 44 L74 52')] },
  ],
  'shoulder-shrug-roll': [
    { spec: { shr: 0, arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: { shr: 6 }, arrows: [arrow('M72 46 L72 36'), arrow('M128 46 L128 36')] },
    { spec: { shr: 0 }, arrows: [arrow('M66 54 Q58 40 70 34'), arrow('M134 54 Q142 40 130 34')] },
  ],
  'shoulder-overhead-triceps': [
    { spec: { arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: { arms: [[-8, -6], { a: [165, 300] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M122 30 L126 40')] },
  ],
  'chest-doorway': [
    { spec: { arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: {}, arrows: [arrow('M100 100 L100 112')] },
  ],
  'chest-clasp-back': [
    { spec: { arms: [[-10, -8], [10, 8]] }, arrows: [] },
    { spec: {}, arrows: [arrow('M116 98 L124 82')] },
  ],
  'chest-hands-behind-head-breathing': [
    { spec: { sw: 15 }, arrows: [] },
    { spec: { sw: 17 }, arrows: [arrow('M62 72 L54 78'), arrow('M138 72 L146 78')] },
    { spec: { sw: 14 }, arrows: [arrow('M54 72 L62 78'), arrow('M146 72 L138 78')] },
  ],
  'back-clasp-round': [
    { spec: { torso: 180, head: 180, arms: [{ to: [112, 84] }, { to: [114, 86] }] }, arrows: [] },
    { spec: { torso: 178, head: 176, arms: [{ to: [138, 58] }, { to: [140, 60] }] }, arrows: [arrow('M156 58 L168 58')] },
    { spec: {}, arrows: [arrow('M156 58 L168 58'), arrow('M84 56 Q78 72 86 88')] },
  ],
  'back-seated-twist': [
    { spec: { sw: 15, head: 180, arms: [{ to: [92, 112], bend: 1 }, { to: [108, 112], bend: -1 }] }, arrows: [] },
    { spec: { sw: 12, head: 186, arms: [{ to: [112, 112], bend: 1 }, { to: [122, 90], bend: -1 }] }, arrows: [arrow('M122 40 Q132 50 130 62')] },
    { spec: {}, arrows: [arrow('M122 40 Q138 56 132 74')] },
  ],
  'waist-knee-to-chest': [
    { spec: { arms: [{ to: [96, 140] }, { to: [98, 140] }], legs: [{ to: [150, 139], bend: -1 }, { to: [152, 139], bend: -1 }] }, arrows: [] },
    { spec: { arms: [{ to: [110, 120] }, { to: [112, 122] }], legs: [{ to: [150, 139], bend: -1 }, { to: [118, 124], bend: 1 }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M104 100 Q94 92 88 100')] },
  ],
  'waist-lying-twist': [
    { spec: { legs: [{ a: [90, 90] }, { a: [90, 90] }] }, arrows: [] },
    { spec: { legs: [{ a: [40, 92] }, { a: [48, 96] }] }, arrows: [arrow('M122 88 Q130 98 138 106')] },
    { spec: {}, arrows: [arrow('M122 88 Q134 108 154 112')] },
  ],
  'waist-prone-press': [
    { spec: { torso: 268, head: 268, arms: [{ to: [84, 140] }, { to: [86, 140] }] }, arrows: [] },
    { spec: { torso: 250, head: 238, arms: [{ to: [98, 141] }, { to: [100, 141] }] }, arrows: [arrow('M72 96 L72 86')] },
    { spec: {}, arrows: [arrow('M70 84 L70 74')] },
  ],
  'hip-figure-four': [
    { spec: { arms: [{ to: [110, 140] }, { to: [112, 140] }], legs: [{ to: [150, 139], bend: -1 }, { to: [152, 139], bend: -1 }] }, arrows: [] },
    { spec: { arms: [{ to: [108, 116] }, { to: [110, 118] }], legs: [{ to: [120, 138], bend: -1 }, { to: [124, 139], bend: -1 }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M122 92 L122 82')] },
  ],
  'hip-seated-figure-four': [
    { spec: { torso: 180, head: 180, arms: [{ to: [100, 106] }, { to: [102, 108] }], legs: [[88, 2], [92, 0]] }, arrows: [] },
    { spec: { torso: 178, head: 178, arms: [{ to: [100, 100] }, { to: [102, 102] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M118 78 L112 88')] },
  ],
  'hip-pigeon': [
    { spec: { hip: [62, 106], torso: 92, head: 92, arms: [{ to: [96, 141] }, { to: [100, 141] }], legs: [{ a: [-4, 264] }, { a: [4, 264] }] }, arrows: [] },
    { spec: {}, arrows: [] },
    { spec: { torso: 142, head: 128, arms: [{ to: [126, 141] }, { to: [128, 141] }] }, arrows: [arrow('M122 72 Q134 86 130 100')] },
  ],
  'leg-quad-standing': [
    { spec: { arms: [[-6, -4], { to: [144, 54], bend: 1 }], legs: [[2, 0], [-2, 0]] }, arrows: [] },
    { spec: {}, arrows: [arrow('M72 104 L78 96')] },
  ],
  'leg-calf-wall': [
    { spec: { hip: [100, 84], torso: 178, head: 176, arms: [{ to: [142, 56] }, { to: [144, 58] }], legs: [[2, 0], [-2, 0]] }, arrows: [] },
    { spec: { hip: [96, 85], torso: 164, head: 160, legs: [{ to: [74, 139], bend: -1 }, { to: [110, 139], bend: -1 }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M70 122 L60 132')] },
  ],
  'calf-seated-stretch': [
    { spec: { torso: 180, head: 180, arms: [{ to: [84, 128] }, { to: [86, 130] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M148 104 L158 94')] },
  ],
  'calf-shin-standing': [
    { spec: { arms: [{ to: [142, 54] }, { to: [144, 56] }], legs: [[2, 0], [-2, 0]] }, arrows: [] },
    { spec: {}, arrows: [arrow('M64 124 L56 134')] },
  ],
  'foot-sole-seated': [
    { spec: { torso: 180, head: 180, arms: [{ to: [100, 106] }, { to: [102, 108] }], legs: [[88, 2], [92, 0]] }, arrows: [] },
    { spec: { torso: 176, head: 172, arms: [{ to: [100, 102] }, { to: [102, 104] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M92 82 L86 76')] },
  ],
  'foot-sole-standing': [
    { spec: { arms: [{ to: [142, 54] }, { to: [144, 56] }], legs: [[2, 0], [-2, 0]] }, arrows: [] },
    { spec: {}, arrows: [arrow('M66 126 L58 134')] },
  ],
  'ankle-rotation-seated': [
    { spec: { arms: [{ to: [100, 106] }, { to: [102, 108] }], legs: [[88, 2], [92, 0]] }, arrows: [] },
    { spec: {}, arrows: [] },
    { spec: {}, arrows: [arrow('M150 84 Q154 96 144 104')], extra: [ring(136, 96, 12)] },
  ],
  'arm-wrist-inner': [
    { spec: { arms: [{ to: [100, 106] }, { to: [102, 108] }] }, arrows: [] },
    { spec: { arms: [{ to: [100, 106] }, { to: [120, 72] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M132 56 L132 66')] },
  ],
  'arm-wrist-outer': [
    { spec: { arms: [{ to: [100, 106] }, { to: [102, 108] }] }, arrows: [] },
    { spec: { arms: [{ to: [100, 106] }, { to: [120, 78] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M134 88 L134 98')] },
  ],
  'thigh-inner-seated': [
    { spec: { legs: [{ a: [-75, 0], s: [0.35, 1] }, { a: [75, 0], s: [0.35, 1] }], arms: [{ to: [88, 112], bend: 1 }, { to: [112, 112], bend: -1 }] }, arrows: [] },
    { spec: { legs: [{ a: [-50, 3], s: [0.6, 1] }, { a: [50, -3], s: [0.6, 1] }], arms: [{ to: [86, 112], bend: 1 }, { to: [114, 112], bend: -1 }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M62 112 L52 118'), arrow('M138 112 L148 118')] },
  ],
  'arm-wrist-finger-release': [
    { spec: { arms: [{ to: [92, 114], bend: 1 }, { to: [108, 114], bend: -1 }] }, arrows: [] },
    { spec: {}, arrows: [], extra: [ring(86, 104, 9), ring(114, 104, 9)] },
  ],
};

// ---------- SVG 래퍼 ----------
const DEFS = `<defs>
<marker id="ah" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill="#ff5a5a"/></marker>
<pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#1d4a6e" stroke-width=".4" opacity=".5"/></pattern>
<pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".6" fill="#9ff7ff"/></pattern>
<linearGradient id="body" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="150"><stop offset="0" stop-color="#1b8aa8"/><stop offset="1" stop-color="#0a3d5c"/></linearGradient>
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#0e3a5c"/><stop offset="1" stop-color="#071a2e"/></radialGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<style>.hl-out path{fill:#6ff0ff;stroke:#6ff0ff;stroke-width:2.2;stroke-linejoin:round}.hl-in path{fill:url(#body);stroke:#7ff3ff;stroke-width:.5;stroke-opacity:.55;stroke-linejoin:round}.hl-dots path{fill:url(#dots);stroke:none;opacity:.75}.prop{fill:none;stroke:#3f86b0;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}.wall{stroke-width:5}.arrow{fill:none;stroke:#ff5a5a;stroke-width:2.5;stroke-linecap:round}</style>
`;
const esc = (alt) => alt.replace(/"/g, '&quot;');
const panel = (body) => `<rect width="200" height="160" fill="url(#bg)"/><rect width="200" height="160" fill="url(#grid)"/>\n${body.join('\n')}`;
const wrap = (alt, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" role="img" aria-label="${esc(alt)}">
${DEFS}
${panel(body)}
</svg>
`;
// ---------- 움직이는 SVG: 컷(FRAMES) 사이를 부드럽게 이어 반복 재생 ----------
// 같은 구조의 경로끼리 <animate attributeName="d">로 보간한다. 컷이 하나뿐이면 정지 그림.

function wrapAnim(alt, base, frames, cycle = 6) {
  const n = frames.length;
  const built = frames.map((c) => build({ ...base.spec, ...c.spec }));
  const hold = 0.14, tr = 1 / n - hold;
  const times = [], idx = [];
  for (let i = 0; i < n; i++) {
    const a = i * (hold + tr);
    times.push(a, a + hold); idx.push(i, i);
  }
  times.push(1); idx.push(0);
  const kt = times.map((t) => r1(t * 1000) / 1000).join(';');
  const spline = times.slice(1).map((_, k) => (idx[k] === idx[k + 1] ? '0 0 1 1' : '0.4 0 0.2 1')).join(';');
  const anim = (attr, vals) => `<animate attributeName="${attr}" dur="${cycle}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${spline}" values="${vals}"/>`;
  const shapesN = built[0].shapes.length;
  const paths = [];
  for (let k = 0; k < shapesN; k++) paths.push(`<path d="${built[0].shapes[k]}">${anim('d', idx.map((i) => built[i].shapes[k]).join(';'))}</path>`);
  const hd = built.map((b) => b.head);
  paths.push(`<path d="${hd[0].d}" transform="rotate(${hd[0].rot} ${hd[0].cx} ${hd[0].cy})"><animateTransform attributeName="transform" type="rotate" dur="${cycle}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${spline}" values="${idx.map((i) => `${hd[i].rot} ${hd[i].cx} ${hd[i].cy}`).join(';')}"/><animate attributeName="d" dur="${cycle}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${spline}" values="${idx.map((i) => hd[i].d).join(';')}"/></path>`);
  const all = paths.join('');
  const marks = frames.map((c, i) => {
    const a = i * (hold + tr), vis = [0, 0, 1, 1, 0, 0], ts = [0, Math.max(0, a - 0.02), a + 0.01, a + hold, Math.min(1, a + hold + 0.03), 1];
    const items = [...(c.extra ?? []), ...(c.arrows ?? [])].join('');
    return items ? `<g opacity="0"><animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" keyTimes="${ts.map((t) => r1(t * 1000) / 1000).join(';')}" values="${vis.join(';')}"/>${items}</g>` : '';
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" role="img" aria-label="${esc(alt)}">
${DEFS}
${panel([...base.props, `<g class="hl-out" filter="url(#glow)">${all}</g>`, `<g class="hl-in">${all}</g>`, `<g class="hl-dots">${all}</g>`, ...marks])}
</svg>
`;
}

mkdirSync(outDir, { recursive: true });
const missing = [];
let n = 0;
for (const bp of seed.body_parts) {
  for (const st of bp.stretches) {
    const base = st.image_url.replace(/^\/images\//, '').replace(/\.[a-z]+$/i, '');
    if (!P[base]) { missing.push(base); continue; }
    const p = P[base]();
    const fr = FRAMES[base];
    const svg = fr ? wrapAnim(st.image_alt, p, fr, Math.round(fr.length * 2.2 * 10) / 10) : wrap(st.image_alt, [...p.props, ...render(p.spec), ...(p.extra ?? []), ...p.arrows]);
    writeFileSync(resolve(outDir, `${base}.svg`), svg);
    n++;
  }
}
console.log(`SVG ${n}개 생성${missing.length ? `, 정의 없음: ${missing.join(', ')}` : ''}`);

