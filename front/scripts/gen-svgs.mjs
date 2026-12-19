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

const ellipseRot = (c, rx, ry, rotDeg) => { // 기울어진 타원(머리). 같은 앵글끼리는 경로 구조가 같아 보간 가능
  const t = (rotDeg * Math.PI) / 180, dx = rx * Math.cos(t), dy = rx * Math.sin(t);
  const a = [c[0] - dx, c[1] - dy], b = [c[0] + dx, c[1] + dy];
  return `M${f(a)}A${rx} ${ry} ${r1(rotDeg)} 0 1 ${f(b)}A${rx} ${ry} ${r1(rotDeg)} 0 1 ${f(a)}Z`;
};

// 두 관절 IK: 기준점 B에서 목표 T로. bend=±1이 관절(팔꿈치·무릎)이 꺾이는 쪽.
function ik(B, T, L1, L2, bend, minFlexDeg = 0) {
  const d = sub(T, B); const D = Math.hypot(d[0], d[1]);
  // 굴곡 한계: 관절 안쪽 각이 minFlexDeg 미만으로 접히지 않게 최소 거리를 둔다.
  const cosT = Math.cos((minFlexDeg * Math.PI) / 180);
  const max = L1 + L2 - 0.01, min = Math.max(Math.abs(L1 - L2) + 0.5, Math.sqrt(L1 * L1 + L2 * L2 - 2 * L1 * L2 * cosT));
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
// ---------- 관절 규칙 ----------
// 팔꿈치는 앞쪽으로만 접히고(전완이 앞으로 올라옴), 무릎은 뒤쪽으로만 접힌다(종아리가 뒤로 접힘). 과신전 없음.
// 옆모습: 꺾이는 쪽을 몸이 바라보는 방향(face)에서 자동 결정. 정면·위: 몸 바깥쪽으로 꺾인다. (명세의 bend 값은 쓰지 않는다)
// 굴곡 한계: 팔꿈치 안쪽 각 ≥ 35°, 무릎 ≥ 30°.
const FLEX_MIN = { arm: 35, leg: 30 };
const dotp = (a, b) => a[0] * b[0] + a[1] * b[1];
function limb(B, spec, L1, L2, ctx) {
  const { kind, view, face, i, right } = ctx;
  if (spec.to) {
    const T = spec.to;
    if (view === 'side') return ik(B, T, L1, L2, kind === 'arm' ? face : -face, FLEX_MIN[kind]);
    const out = add(add([0, 0], right, i), [0, kind === 'arm' ? 0.3 : 0]);
    const score = (c) => { const j = c[1]; const m = [(B[0] + c[2][0]) / 2, (B[1] + c[2][1]) / 2]; return (j[0] - m[0]) * out[0] + (j[1] - m[1]) * out[1]; };
    const A = ik(B, T, L1, L2, 1, FLEX_MIN[kind]), Bc = ik(B, T, L1, L2, -1, FLEX_MIN[kind]);
    return score(A) >= score(Bc) ? A : Bc;
  }
  const c = fkChain(B, spec.a ?? spec, L1, L2, spec.s);
  if (view !== 'side') return c;
  // 각도로 준 팔다리: 접히는 방향이 틀리면 전완/종아리를 윗마디 기준으로 뒤집고, 굴곡 한계를 넘으면 줄인다.
  const du = norm(sub(c[1], c[0]));
  let df = norm(sub(c[2], c[1]));
  const nA = [face * du[1], -face * du[0]]; // 윗마디 기준 앞쪽 법선
  const want = kind === 'arm' ? 1 : -1;
  if (dotp(df, nA) * want < -1e-6) { const k = 2 * dotp(df, du); df = [k * du[0] - df[0], k * du[1] - df[1]]; }
  const phiMax = ((180 - FLEX_MIN[kind]) * Math.PI) / 180;
  const phi = Math.acos(Math.max(-1, Math.min(1, dotp(du, df))));
  if (phi > phiMax) { const sg = Math.sign(dotp(df, nA)) || want; df = add([du[0] * Math.cos(phiMax), du[1] * Math.cos(phiMax)], nA, Math.sin(phiMax) * sg); }
  c[2] = add(c[1], df, L2 * (spec.s?.[1] ?? 1));
  return c;
}

// 굵기가 변하는 캡슐(관절 a→b)
function capsule(a, b, ra, rb) {
  const n = norm([-(b[1] - a[1]), b[0] - a[0]]);
  const p1 = add(a, n, ra), p2 = add(b, n, rb), p3 = add(b, n, -rb), p4 = add(a, n, -ra);
  return `M${f(p1)}L${f(p2)}A${rb} ${rb} 0 0 0 ${f(p3)}L${f(p4)}A${ra} ${ra} 0 0 0 ${f(p1)}Z`;
}
const poly = (pts) => `M${pts.map(f).join('L')}Z`;

// 손바닥 윤곽(참고 그림 기준, 손가락 끝이 위쪽·엄지가 오른쪽인 손). 점들을 부드러운 닫힌 곡선으로 잇는다.
const HAND_PTS = [[125,170],[150,215],[190,272],[170,190],[163,115],[185,86],[212,125],[238,215],[252,262],[248,170],[250,95],[270,52],[293,110],[298,200],[308,255],[330,170],[338,115],[362,93],[380,130],[378,230],[372,325],[410,290],[440,268],[468,268],[478,285],[460,310],[420,370],[385,430],[330,478],[260,490],[200,470],[165,410],[140,330],[115,230],[105,190],[115,172]];
function handPath(cx, cy, mirror = 1, k = 0.045) {
  const pts = HAND_PTS.map(([x, y]) => [cx + (x - 290) * k * mirror, cy + (y - 330) * k]);
  const n = pts.length, P = (i) => pts[(i + n) % n];
  let d = `M${f(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return d + 'Z';
}

// ---------- 자세 → 도형 ----------
function build(spec) {
  const view = spec.view ?? 'front'; // front 정면 / side 옆모습 / top 위에서 본 모습
  const face = spec.face ?? 1; // 옆모습에서 바라보는 방향(1 오른쪽, -1 왼쪽)
  const H = spec.hip;
  const t = spec.torso ?? 180;
  const up = dir(t); // 엉덩이 → 허리 중간(아래 몸통 방향)
  const curl = view === 'side' ? (spec.curl ?? 0) : 0; // 등 굽힘(+: 등을 둥글게, -: 젖힘). 윗몸통만 앞쪽으로 꺾는다.
  const rightL = [-up[1], up[0]], fwL = [rightL[0] * (spec.face ?? 1), rightL[1] * (spec.face ?? 1)];
  const cr = (curl * Math.PI) / 180;
  const upU = norm([up[0] * Math.cos(cr) + fwL[0] * Math.sin(cr), up[1] * Math.cos(cr) + fwL[1] * Math.sin(cr)]); // 윗몸통 방향
  const MID = add(H, up, TORSO / 2);
  const N = add(MID, upU, TORSO / 2);
  const tU = (Math.atan2(upU[0], upU[1]) * 180) / Math.PI;
  const hd = spec.head ?? (curl ? tU : t);
  const HC = add(N, dir(hd), NECK + HEAD_R);
  const right = [-upU[1], upU[0]]; // 윗몸통 기준 화면 오른쪽
  const fw = [right[0] * face, right[1] * face]; // 옆모습의 앞쪽
  const sw = view === 'side' ? 0 : (spec.sw ?? SW);
  const hw = view === 'side' ? 0 : 6.5;
  const S0 = add(N, upU, -3 + (spec.shr ?? 0));
  const shoulder = (i) => add(S0, right, i * sw); // i=-1 화면 왼쪽, +1 화면 오른쪽
  const hipP = (i) => add(H, right, i * hw);
  const arms = spec.arms ?? [[-12, -8], [12, 8]];
  const legs = spec.legs ?? [[-4, -1], [4, 1]];
  const shapes = [];
  const warns = [];
  const deg = (r) => Math.round((r * 180) / Math.PI);
  // 관절 가동범위 점검(옆모습): 어깨 뒤로 젖힘 ≤ 65°, 고관절 뒤로 젖힘 ≤ 60°(골반 기울기 포함), 팔꿈치·무릎 방향/굴곡
  const check = (kind, [j0, j1, j2]) => {
    if (view !== 'side') return;
    const du = norm(sub(j1, j0)), df = norm(sub(j2, j1)), tb = [-up[0], -up[1]];
    const ant = (v) => dotp(v, fw); // 앞쪽 성분
    const ang0 = deg(Math.acos(Math.max(-1, Math.min(1, dotp(du, tb)))));
    if (ant(du) >= 0) { if (kind === 'leg' && ang0 > 135) warns.push(`고관절 굽힘 ${ang0}°`); }
    else if (ang0 > (kind === 'arm' ? 65 : 60)) warns.push(`${kind === "arm" ? "어깨" : "고관절"} 뒤로 ${ang0}° [${f(j0)}→${f(j1)}→${f(j2)}]`);
    const nA = [face * du[1], -face * du[0]];
    const s_ = dotp(df, nA) * (kind === 'arm' ? 1 : -1);
    if (s_ < -0.02) warns.push(`${kind === 'arm' ? '팔꿈치' : '무릎'} 반대로 꺾임`);
  };

  const drawLeg = (i, sp) => {
    const [h0, k, an] = limb(hipP(i), sp, THIGH, SHIN, { kind: 'leg', view, face, i, right });
    check('leg', [h0, k, an]);
    // noShin: 옆모습에서 무릎을 바깥으로 접은 다리는 정강이·발이 몸 반대쪽을 향해 보이지 않는다. 도형 수는 같게(보간용) 점만 남긴다.
    const mid = [(h0[0] + k[0]) / 2, (h0[1] + k[1]) / 2], tiny = capsule(mid, add(mid, [0.05, 0]), 0.05, 0.05); // 허벅지 안쪽에 숨겨 점이 보이지 않게 한다
    if (sp && sp.noShin) { shapes.push(capsule(h0, k, 6.4, 4.6), tiny, tiny); return; }
    shapes.push(capsule(h0, k, 6.4, 4.6), capsule(k, an, 4.6, 3));
    if (view === 'front') { shapes.push(ellipse([an[0] + i * 2.5, an[1] + 3], 4.4, 3)); return; }
    const sd = sub(an, k);
    // 위에서 본 하체 전용(발등이 바닥에 닿은 자세): 발끝이 정강이 방향으로 이어진다.
    const fd = spec.legsOnly || spec.footAlong ? norm(sd) : dir((Math.atan2(sd[0], sd[1]) * 180) / Math.PI + 90 * face);
    shapes.push(capsule(an, add(an, fd, 8), 3, 2.4));
  };
  const drawArm = (i, sp) => {
    const [s0, e, w] = limb(shoulder(i), sp, UP_ARM, FORE, { kind: 'arm', view, face, i, right });
    check('arm', [s0, e, w]);
    shapes.push(capsule(s0, e, 4.3, 3.3), capsule(e, w, 3.3, 2.4), ellipse(w, 3, 3));
  };

  // 위에서 본 하체 전용(상체·얼굴·골반 생략): 두 다리와 바닥을 짚은 손만 그린다.
  if (spec.legsOnly) {
    for (const [hx, hy] of spec.hands ?? []) shapes.push(handPath(hx, hy, hx < 100 ? 1 : -1)); // 몸 중심 쪽에 엄지가 오는 손바닥
    drawLeg(-1, legs[0]); drawLeg(1, legs[1]);
    return { warns, shapes };
  }
  // 그리는 순서(뒤 → 앞): 먼 쪽 팔다리(옆모습) → 몸통 → 목·머리 → 가까운 쪽 팔다리.
  // 머리보다 팔을 나중에 그려서 머리 뒤에 손을 댄 자세에서도 손이 머리에 가려지지 않는다. 먼 쪽 팔은 몸통 뒤라 가려지는 게 맞다.
  // 앉은 정면 자세는 허벅지가 카메라 쪽으로 나오므로 몸통보다 앞에 그린다(안 그러면 올린 다리가 몸통 뒤로 숨는다).
  const legsOverTorso = view === 'front' && H[1] > 100;
  if (view === 'side') { drawLeg(0, legs[0]); drawArm(0, arms[0]); } else if (!legsOverTorso) { drawLeg(-1, legs[0]); drawLeg(1, legs[1]); }
  if (view === 'side') {
    const fwLo = fwL;
    const P = (s, w) => (s <= 0.5 ? add(add(H, up, TORSO * s), fwLo, w) : add(add(MID, upU, TORSO * (s - 0.5)), fw, w));
    shapes.push(poly([P(0, -7), P(0.2, -6), P(0.5, -5.6), P(0.55, -5.6), P(0.85, -7.5), P(1, -4), P(1, 4), P(0.85, 8.5), P(0.6, 6.5), P(0.5, 6.5), P(0.3, 6.5), P(0, 7)]));
  } else {
    const sl = shoulder(-1), sr = shoulder(1);
    const wz = (s, w) => add(add(H, up, TORSO * s), right, w);
    shapes.push(poly([add(sl, right, -2), add(S0, up, 2.5), add(sr, right, 2), wz(0.62, 8.5), wz(0, 10.5), wz(0, -10.5), wz(0.62, -8.5)]));
  }
  if (legsOverTorso) { drawLeg(-1, legs[0]); drawLeg(1, legs[1]); }
  shapes.push(capsule(N, add(N, dir(hd), NECK + 3), 3.4, 3));
  shapes.push(ellipseRot(HC, 6.4, 7.8, 180 - hd));
  if (view === 'side') { drawLeg(1, legs[1]); drawArm(1, arms[1]); } else { drawArm(-1, arms[0]); drawArm(1, arms[1]); }
  return { warns, shapes };
}

function render(spec) {
  const { shapes } = build(spec);
  const all = shapes.map((d) => `<path d="${d}"/>`).join('');
  return [`<g class="hl-out" filter="url(#glow)">${all}</g>`, `<g class="hl-in">${all}</g>`];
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
    props: [floor], arrows: [arrow('M138 28 L126 31')],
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
    props: [floor], arrows: [arrow('M96 100 Q86 94 82 104')],
    spec: { view: 'side', hip: [100, 134], torso: 270, face: 1, head: 270,
      arms: [{ to: [86, 114] }, { to: [88, 116] }],
      legs: [{ to: [155, 138] }, { a: [220, 70] }] },
  }),
  'waist-lying-twist': () => ({
    props: [mat], arrows: [arrow('M122 88 Q134 108 154 112')],
    spec: { view: 'top', hip: [112, 80], torso: 270, head: 268,
      arms: [{ to: [66, 130] }, { to: [66, 30] }],
      legs: [{ a: [8, 92] }, { a: [16, 96] }] },
  }),
  'waist-prone-press': () => ({
    props: [floor], arrows: [arrow('M70 84 L70 96')],
    spec: { view: 'side', footAlong: true, hip: [132, 133], torso: 236, curl: -18, face: -1, head: 214,
      arms: [{ to: [100, 141] }, { to: [102, 141] }],
      legs: [{ to: [186, 137], bend: -1 }, { to: [188, 137], bend: -1 }] },
  }),
  'hip-figure-four': () => ({
    props: [floor], arrows: [arrow('M122 92 L122 82')],
    spec: { view: 'side', hip: [86, 134], torso: 270, face: 1, head: 270,
      arms: [{ to: [106, 112] }, { to: [108, 114] }],
      legs: [{ to: [122, 138], bend: -1 }, { to: [110, 110], bend: -1 }] },
  }),
  'hip-seated-figure-four': () => ({
    props: [chairFront], arrows: [arrow('M60 98 L72 104')],
    spec: { view: 'front', hip: SIT_FRONT, legs: [{ a: [-75, 0], s: [0.35, 1] }, { to: [86, 104] }],
      arms: [{ to: [92, 104] }, { to: [104, 102] }] },
  }),
  'hip-pigeon': () => ({
    props: [floor], arrows: [arrow('M122 72 Q134 86 130 100')],
    spec: { view: 'side', footAlong: true, hip: [96, 137], torso: 174, head: 168,
      arms: [{ to: [118, 141] }, { to: [120, 141] }],
      legs: [{ a: [272, 271] }, { a: [88, 262], noShin: true }] }, // 먼 쪽(왼) 다리는 뒤로 곧게, 가까운 쪽(오른) 다리는 앞으로 접어 정강이·발은 몸 안쪽이라 가려진다
  }),
  'leg-quad-standing': () => ({
    props: [floor, wall(148)], arrows: [arrow('M72 104 L78 96')],
    spec: { view: 'side', hip: STAND,
      arms: [{ to: [88, 90], bend: 1 }, { to: [144, 54], bend: 1 }],
      legs: [{ a: [2, 0] }, { to: [86, 88], bend: -1 }] },
  }),
  'leg-hamstring-seated': () => ({
    props: [chairSide(64)], arrows: [arrow('M142 112 L154 112')],
    spec: { view: 'side', hip: SIT_SIDE, torso: 148, head: 136,
      arms: [{ to: [122, 124] }, { to: [126, 126] }],
      legs: [{ a: [90, 0] }, { to: [128, 137], bend: -1 }] },
  }),
  'thigh-inner-seated': () => ({
    props: [chairFront], arrows: [arrow('M62 112 L52 118'), arrow('M138 112 L148 118')],
    spec: { view: 'front', hip: SIT_FRONT,
      legs: [{ a: [-62, 5], s: [0.8, 0.72] }, { a: [62, -5], s: [0.8, 0.72] }],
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
    spec: { view: 'side', hip: [58, 135], torso: 162, curl: 12, head: 150,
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
    props: [chairSide(64)], arrows: [arrow('M130 92 L124 88')],
    spec: { view: 'side', hip: SIT_SIDE, torso: 168, head: 158,
      arms: [{ to: [126, 100] }, { to: [128, 102] }],
      legs: [{ a: [90, 0] }, { to: [130, 104] }] },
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
      legs: [{ a: [90, 0] }, { to: [132, 108] }] },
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
    { spec: { torso: 164, curl: 8, head: 160, arms: [{ to: [112, 112] }, { to: [114, 114] }] }, arrows: [arrow('M104 62 Q112 66 114 74')] },
    { spec: { torso: 148, curl: 14, head: 136, arms: [{ to: [126, 126] }, { to: [128, 128] }] }, arrows: [arrow('M142 112 L154 112')], extra: [ring(120, 112, 16)] },
  ],
  'back-cat-cow': [
    { spec: { torso: 90, head: 92 }, arrows: [] },
    { spec: { torso: 106, curl: 30, head: 36 }, arrows: [arrow('M72 62 Q92 50 112 62')] },
    { spec: { torso: 80, curl: -30, head: 140 }, arrows: [arrow('M70 96 Q92 112 116 100')] },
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
    { spec: { view: 'front', arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: { view: 'front', arms: [[-8, -6], { a: [165, 300] }] }, arrows: [] },
    { spec: { view: 'front' }, arrows: [arrow('M138 28 L126 31')] },
    { spec: { view: 'side', head: 178, legs: [[2, 0], [-2, 0]], arms: [{ to: [100, 34] }, { a: [178, 290] }] }, arrows: [arrow('M80 76 L90 76')], extra: [ring(106, 78, 9)] },
  ],
  'chest-doorway': [
    { spec: { arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: {}, arrows: [] },
    { spec: { view: 'side', torso: 168, head: 168, legs: [{ to: [116, 139] }, { to: [80, 139] }], arms: [{ to: [126, 34] }, { to: [126, 36] }] },
      props: [`<line x1="132" y1="16" x2="132" y2="${FLOOR}" class="prop wall"/>`, floor], arrows: [arrow('M106 84 L116 84')] },
  ],
  'chest-clasp-back': [
    { spec: { view: 'front', arms: [[-10, -8], [10, 8]] }, arrows: [] },
    { spec: { view: 'side', head: 178, legs: [[2, 0], [-2, 0]], arms: [{ to: [86, 88] }, { to: [88, 88] }] }, arrows: [] },
    { spec: { view: 'side', torso: 176, head: 176, legs: [[2, 0], [-2, 0]], arms: [{ to: [78, 78] }, { to: [80, 80] }] }, arrows: [arrow('M72 92 L68 78')] },
  ],
  'chest-hands-behind-head-breathing': [
    { spec: { view: 'front', sw: 15 }, arrows: [] },
    { spec: { view: 'front', sw: 17 }, arrows: [arrow('M62 72 L54 78'), arrow('M138 72 L146 78')] },
    { spec: { view: 'front', sw: 14 }, arrows: [arrow('M54 72 L62 78'), arrow('M146 72 L138 78')] },
    { spec: { view: 'side', legs: [[2, 0], [-2, 0]], arms: [{ to: [96, 36] }, { to: [98, 36] }] }, arrows: [arrow('M118 66 L126 66')] },
  ],
  'back-clasp-round': [
    { spec: { view: 'front', arms: [[-8, -6], [8, 6]] }, arrows: [] },
    { spec: { view: 'front', arms: [{ to: [97, 66] }, { to: [103, 66] }] }, arrows: [] },
    { spec: { view: 'side', torso: 178, head: 176, arms: [{ to: [138, 58] }, { to: [140, 60] }], legs: [[2, 0], [-2, 0]] }, arrows: [arrow('M156 58 L168 58')] },
    { spec: { view: 'side', torso: 166, curl: 22, head: 150, arms: [{ to: [146, 66] }, { to: [148, 68] }], legs: [[2, 0], [-2, 0]] }, arrows: [arrow('M156 66 L168 66'), arrow('M84 56 Q78 72 86 88')] },
  ],
  'back-seated-twist': [
    { spec: { sw: 15, head: 180, arms: [{ to: [92, 112], bend: 1 }, { to: [108, 112], bend: -1 }] }, arrows: [] },
    { spec: { sw: 12, head: 186, arms: [{ to: [112, 112], bend: 1 }, { to: [122, 90], bend: -1 }] }, arrows: [arrow('M122 40 Q132 50 130 62')] },
    { spec: {}, arrows: [arrow('M122 40 Q138 56 132 74')] },
  ],
  'waist-knee-to-chest': [
    { spec: { arms: [{ to: [102, 138] }, { to: [104, 138] }], legs: [{ to: [155, 138] }, { to: [156, 138] }] }, arrows: [] },
    { spec: { arms: [{ to: [108, 112] }, { to: [110, 114] }], legs: [{ to: [155, 138] }, { a: [160, 100] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M96 100 Q86 94 82 104')] },
  ],
  'waist-lying-twist': [
    { spec: { view: 'side', hip: [86, 134], torso: 270, face: 1, head: 270, arms: [{ to: [108, 140] }, { to: [110, 141] }], legs: [{ to: [124, 138], bend: -1 }, { to: [128, 139], bend: -1 }] }, props: [floor], arrows: [] },
    { spec: { legs: [{ a: [40, 92] }, { a: [48, 96] }] }, arrows: [arrow('M122 88 Q130 98 138 106')] },
    { spec: {}, arrows: [arrow('M122 88 Q134 108 154 112')] },
  ],
  'waist-prone-press': [
    { spec: { torso: 268, head: 268, arms: [{ to: [64, 138] }, { to: [66, 138] }] }, arrows: [] },
    { spec: { torso: 250, curl: -10, head: 238, arms: [{ to: [98, 141] }, { to: [100, 141] }] }, arrows: [arrow('M72 96 L72 86')] },
    { spec: {}, arrows: [arrow('M70 84 L70 74')] },
  ],
  'hip-figure-four': [
    { spec: { arms: [{ to: [110, 140] }, { to: [112, 140] }], legs: [{ to: [150, 139], bend: -1 }, { to: [152, 139], bend: -1 }] }, arrows: [] },
    { spec: { arms: [{ to: [108, 116] }, { to: [110, 118] }], legs: [{ to: [120, 138], bend: -1 }, { to: [124, 139], bend: -1 }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M122 92 L122 82')] },
  ],
  'hip-seated-figure-four': [
    { spec: { legs: sitFrontLegs, arms: [{ to: [90, 112] }, { to: [110, 112] }] }, arrows: [] },
    { spec: { legs: [{ a: [-75, 0], s: [0.35, 1] }, { to: [92, 108] }], arms: [{ to: [94, 106] }, { to: [108, 106] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M60 98 L72 104')] },
    { spec: { view: 'side', hip: SIT_SIDE, torso: 150, curl: 12, head: 138, legs: [{ to: [108, 140] }, { a: [118, 25], s: [1, 0.8] }], arms: [{ to: [112, 108] }, { to: [114, 110] }] }, arrows: [arrow('M92 66 Q108 70 112 84')], props: [chairSide(64)] },
  ],
  'hip-pigeon': [
    { spec: { hip: [62, 106], torso: 92, head: 92, arms: [{ to: [96, 141] }, { to: [100, 141] }], legs: [{ a: [-4, 264] }, { a: [4, 264] }] }, arrows: [] },
    { spec: {}, arrows: [] },
    { spec: { view: 'top', legsOnly: true, hip: [100, 84], torso: 180, hands: [[68, 66], [132, 66]], legs: [{ a: [0, 0] }, { a: [165, 305], s: [1, 1.2] }] },
      props: [mat, `<text x="100" y="30" text-anchor="middle" font-size="8" fill="#8fdcff" font-family="sans-serif">▲ 앞쪽</text>`],
      arrows: [],
      extra: [`<path class="arrow" d="M109.8 71.4A15 15 0 0 1 101.4 65.5" fill="none" stroke-width="1.6"/>`,
        `<text x="122" y="88" font-size="9" font-weight="700" fill="#ff8a8a" font-family="sans-serif">약 40°</text>`,
        `<text x="132" y="104" font-size="7.5" font-weight="700" fill="#ffd0d0" font-family="sans-serif">접힌 각도 조절</text>`,
        `<text x="132" y="116" font-size="7.5" fill="#ffd0d0" font-family="sans-serif">작게 → 쉬움</text>`,
        `<text x="132" y="128" font-size="7.5" fill="#ffd0d0" font-family="sans-serif">크게 → 어려움</text>`] },
    { spec: { torso: 128, curl: 14, head: 114, arms: [{ to: [122, 141] }, { to: [124, 141] }] }, arrows: [arrow('M122 72 Q134 86 130 100')] },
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
    { spec: { torso: 174, head: 168, arms: [{ to: [112, 100] }, { to: [114, 102] }], legs: [{ a: [90, 0] }, { to: [128, 116] }] }, arrows: [] },
    { spec: {}, arrows: [arrow('M130 92 L124 88')] },
  ],
  'foot-sole-standing': [
    { spec: { arms: [{ to: [142, 54] }, { to: [144, 56] }], legs: [[2, 0], [-2, 0]] }, arrows: [] },
    { spec: {}, arrows: [arrow('M66 126 L58 134')] },
  ],
  'ankle-rotation-seated': [
    { spec: { arms: [{ to: [100, 106] }, { to: [102, 108] }], legs: [[88, 2], [92, 0]] }, arrows: [] },
    { spec: {}, arrows: [] },
    { spec: {}, arrows: [arrow('M156 94 Q160 108 150 118')], extra: [ring(140, 108, 12)] },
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
    { spec: { legs: [{ a: [-50, 3], s: [0.6, 0.72] }, { a: [50, -3], s: [0.6, 0.72] }], arms: [{ to: [86, 112], bend: 1 }, { to: [114, 112], bend: -1 }] }, arrows: [] },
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
<linearGradient id="body" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="150"><stop offset="0" stop-color="#1b8aa8"/><stop offset="1" stop-color="#0a3d5c"/></linearGradient>
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#0e3a5c"/><stop offset="1" stop-color="#071a2e"/></radialGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<style>.hl-out path{fill:#6ff0ff;stroke:#6ff0ff;stroke-width:2.2;stroke-linejoin:round}.hl-in path{fill:url(#body);stroke:#9ff7ff;stroke-width:1;stroke-opacity:.9;stroke-linejoin:round}.prop{fill:none;stroke:#3f86b0;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}.wall{stroke-width:5}.arrow{fill:none;stroke:#ff5a5a;stroke-width:2.5;stroke-linecap:round}</style>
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
  const specs = frames.map((c) => ({ ...base.spec, ...c.spec }));
  const built = specs.map((sp) => build(sp));
  const hold = 0.14, tr = 1 / n - hold;
  const times = [], idx = [];
  for (let i = 0; i < n; i++) { const a = i * (hold + tr); times.push(a, a + hold); idx.push(i, i); }
  times.push(1); idx.push(0);
  const kt = times.map((t) => r1(t * 1000) / 1000).join(';');
  const spline = times.slice(1).map((_, k) => (idx[k] === idx[k + 1] ? '0 0 1 1' : '0.4 0 0.2 1')).join(';');
  const anim = (attr, vals) => `<animate attributeName="${attr}" dur="${cycle}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${spline}" values="${vals}"/>`;
  // 앵글(view)이 같은 연속 컷은 한 덩어리(run)로 묶어 도형을 부드럽게 변형하고, 앵글이 바뀌는 곳은 덩어리끼리 크로스페이드한다.
  const runs = [];
  specs.forEach((sp, i) => { const v = sp.view ?? 'front'; const last = runs[runs.length - 1]; if (last && last.view === v) last.end = i; else runs.push({ view: v, start: i, end: i }); });
  const groups = runs.map((r) => {
    const at = (k) => Math.min(r.end, Math.max(r.start, idx[k]));
    const cnt = built[r.start].shapes.length;
    const paths = [];
    for (let q = 0; q < cnt; q++) paths.push(`<path d="${built[r.start].shapes[q]}">${runs.length === 1 && r.start === r.end ? '' : anim('d', idx.map((_, k) => built[at(k)].shapes[q]).join(';'))}</path>`);
    const op = runs.length > 1
      ? `<animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" keyTimes="${kt}" values="${idx.map((i) => (i >= r.start && i <= r.end ? 1 : 0)).join(';')}"/>` : '';
    const VIEW_LABEL = { front: '앞모습', side: '옆모습', top: '위에서 본 모습' };
    const lab = frames[r.start].label ?? (runs.length > 1 ? VIEW_LABEL[r.view] : '');
    const pr = (frames[r.start].props ?? base.props).join('') + (lab ? `<text x="8" y="152" font-size="8" fill="#8fdcff" font-family="sans-serif">${lab}</text>` : '');
    return { all: paths.join(''), op, pr };
  });
  const layer = (cls, extra = '') => `<g class="${cls}" ${extra}>${groups.map((g) => `<g>${g.op}${g.all}</g>`).join('')}</g>`;
  const marks = frames.map((c, i) => {
    const a = i * (hold + tr), vis = [0, 0, 1, 1, 0, 0], ts = [0, Math.max(0, a - 0.02), a + 0.01, a + hold, Math.min(1, a + hold + 0.03), 1];
    const items = [...(c.extra ?? []), ...(c.arrows ?? [])].join('');
    return items ? `<g opacity="0"><animate attributeName="opacity" dur="${cycle}s" repeatCount="indefinite" keyTimes="${ts.map((t) => r1(t * 1000) / 1000).join(';')}" values="${vis.join(';')}"/>${items}</g>` : '';
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" role="img" aria-label="${esc(alt)}">
${DEFS}
${panel([groups.map((g) => `<g>${g.op}${g.pr}</g>`).join(''), layer('hl-out', 'filter="url(#glow)"'), layer('hl-in'), ...marks])}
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
    if (process.env.DUMP_FRAMES && fr) { // 점검용: 컷별 정지 그림을 지정 폴더에 저장
      mkdirSync(process.env.DUMP_FRAMES, { recursive: true });
      fr.forEach((c, i) => writeFileSync(resolve(process.env.DUMP_FRAMES, `${base}_${i + 1}.svg`), wrap(st.image_alt, [...(c.props ?? p.props), ...render({ ...p.spec, ...c.spec }), ...(c.extra ?? []), ...(c.arrows ?? [])])));
    }
    n++;
  }
}
const allSpecs = Object.keys(P).flatMap((k) => { const p = P[k](); return (FRAMES[k] ?? [{ spec: {} }]).map((c, i) => [`${k}#${i + 1}`, build({ ...p.spec, ...c.spec }).warns]); });
for (const [k, w] of allSpecs) if (w.length) console.warn(`관절 점검 ${k}: ${[...new Set(w)].join(', ')}`);
console.log(`SVG ${n}개 생성${missing.length ? `, 정의 없음: ${missing.join(', ')}` : ''}`);

