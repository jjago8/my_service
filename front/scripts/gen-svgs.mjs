// 스트레칭 선 그림(SVG) 생성기. 사용: node scripts/gen-svgs.mjs → front/public/images/*.svg
// 관절 좌표(막대)를 몸통·팔·다리로 자동 분류해 옷·피부색·두께가 있는 인물로 렌더링하고 소품(의자·벽·바닥)을 곁들인다. 이미지 파일명은 db/seed.json의 image_url 기준.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(here, '../public/images');
const seed = JSON.parse(readFileSync(resolve(here, '../../db/seed.json'), 'utf8'));

const FLOOR = 142;
const floor = `<line x1="10" y1="${FLOOR}" x2="190" y2="${FLOOR}" class="prop"/>`;
const chairSide = (x = 60) => // 오른쪽을 보고 앉는 의자(옆모습)
  `<polyline class="prop" points="${x},${FLOOR} ${x},100 ${x + 50},100 ${x + 50},${FLOOR}"/><polyline class="prop" points="${x},100 ${x},52"/>`;
const chairFront = `<polyline class="prop" points="68,${FLOOR} 68,102 132,102 132,${FLOOR}"/>`;
const wall = (x) => `<line x1="${x}" y1="20" x2="${x}" y2="${FLOOR}" class="prop wall"/>`;
const arrow = (d) => `<path d="${d}" class="arrow" marker-end="url(#ah)"/>`;
const head = (x, y) => ({ kind: 'head', x, y });
const chain = (...p) => ({ kind: 'chain', p });
// 옆모습 앉은 자세 기본(오른쪽 향함): 엉덩이 (78,98)
const seated = (extra = '') => chairSide(60) + extra;


// ---- 인물 렌더러: 막대(관절 좌표)를 몸통·팔·다리로 분류해 두께·옷·피부색이 있는 인물로 그린다 ----
const pts = (p) => p.map((q) => q.join(',')).join(' ');
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const len = (p) => p.slice(1).reduce((s, q, i) => s + dist(p[i], q), 0);
const OVERRIDE = { 'waist-prone-press': { 2: 'arm' }, 'waist-lying-twist': { 2: 'leg' } };

const TORSO_IDX = { 'neck-side-tilt': 1 }; // 자동 판별이 틀리는 자세: 몸통 chain 번호

function person(name, items) {
  const heads = items.filter((i) => i.kind === 'head');
  const chains = items.filter((i) => i.kind === 'chain').map((c) => ({ p: c.p }));
  const props = items.filter((i) => typeof i === 'string');
  const h = heads[0];
  let torso = TORSO_IDX[name] != null ? chains[TORSO_IDX[name]] : null;
  if (h && !torso) {
    for (const lim of [14, 23]) { // 머리에 가장 가까운 끝점부터 찾는다(팔이 목 근처에서 시작하는 경우 배제)
      for (const c of chains) {
        const d = Math.min(dist(c.p[0], [h.x, h.y]), dist(c.p[c.p.length - 1], [h.x, h.y]));
        if (d <= lim && len(c.p) > 30 && (!torso || d < torso.d)) { torso = c; torso.d = d; }
      }
      if (torso) break;
    }
  }
  if (torso && dist(torso.p[0], [h.x, h.y]) > dist(torso.p[torso.p.length - 1], [h.x, h.y])) torso.p = [...torso.p].reverse();
  const hip = torso ? torso.p[torso.p.length - 1] : null;
  chains.forEach((c, i) => {
    if (c === torso) { c.role = 'torso'; return; }
    const ov = OVERRIDE[name]?.[i];
    if (ov) { c.role = ov; return; }
    if (len(c.p) <= 30 && h && dist(c.p[0], [h.x, h.y]) < 26 || h && dist(c.p[c.p.length - 1], [h.x, h.y]) < 14 && len(c.p) <= 30) { c.role = 'neck'; return; }
    if (hip && dist(c.p[0], hip) <= 10) c.role = 'leg';
    else if (hip && dist(c.p[c.p.length - 1], hip) <= 10) { c.p = [...c.p].reverse(); c.role = 'leg'; }
    else c.role = 'arm';
  });
  // 홀로그램 몸 그림(BodyMap)과 같은 스타일: 외곽 발광 → 어두운 청록 채움 → 점 무늬 3겹으로 그린다.
  const shapes = []; // { p, w } 꺾은선 / { c, r } 원 / { foot } 발
  const seg = (p, w) => shapes.push({ p, w });
  const dot = (x, y, r) => shapes.push({ c: [x, y], r });
  for (const c of chains.filter((c) => c.role === 'leg')) {
    const e = c.p[c.p.length - 1], b = c.p[c.p.length - 2];
    const dir = e[0] >= b[0] ? 1 : -1;
    seg(c.p, 8); seg(c.p.slice(0, 2), 11); // 허벅지는 더 굵게
    shapes.push({ foot: [e[0] + dir * 3, e[1] + 1] });
  }
  for (const c of chains.filter((c) => c.role === 'torso')) seg(c.p, 17);
  for (const c of chains.filter((c) => c.role === 'neck')) seg(c.p, 6);
  for (const c of chains.filter((c) => c.role === 'arm')) {
    seg(c.p, 5.5); seg(c.p.slice(0, 2), 7.5); // 윗팔은 더 굵게
    const e = c.p[c.p.length - 1];
    dot(e[0], e[1], 3.6);
  }
  if (h) {
    if (torso && !chains.some((c) => c.role === 'neck')) seg([torso.p[0], [h.x, h.y]], 6);
    dot(h.x, h.y, 9);
  }
  const draw = (cls, grow) => shapes.map((q) => q.p
    ? `<polyline class="${cls}" points="${pts(q.p)}" stroke-width="${q.w + grow}"/>`
    : q.foot ? `<ellipse class="${cls}" cx="${q.foot[0]}" cy="${q.foot[1]}" rx="${6.5 + grow / 2}" ry="${3.4 + grow / 2}"/>`
    : `<circle class="${cls}" cx="${q.c[0]}" cy="${q.c[1]}" r="${q.r + grow / 2}"/>`).join('');
  return [...props, `<g filter="url(#glow)">${draw('hl-out', 3)}</g>`, draw('hl-in', 0), draw('hl-dots', 0)];
}

const P = {
  'neck-side-tilt': () => [
    // 정면 기준: 머리는 화면 오른쪽(본인 왼쪽)으로 기울고, 오른쪽 어깨에서 올라온 손이 머리 반대편을 잡는다. 왼팔은 의자를 잡는다.
    chairFront, head(108, 40), chain([100, 60], [106, 50]), chain([100, 60], [100, 102]), chain([80, 64], [120, 64]),
    chain([80, 64], [72, 90], [76, 102]), chain([120, 64], [134, 44], [116, 25], [101, 31]),
    chain([92, 102], [90, FLOOR]), chain([108, 102], [110, FLOOR]), arrow('M80 20 Q106 4 132 16'),
  ],
  'neck-chin-tuck': () => [
    seated(), head(88, 42), chain([78, 56], [78, 98]), chain([78, 98], [115, 98], [115, FLOOR]),
    chain([78, 62], [96, 76], [112, 76]), arrow('M118 40 L100 40'),
  ],
  'neck-forward-bend': () => [
    seated(), head(100, 56), chain([78, 98], [78, 60], [92, 50]), chain([78, 98], [115, 98], [115, FLOOR]),
    chain([78, 62], [86, 44], [102, 40]), arrow('M118 44 Q122 60 112 72'),
  ],
  'shoulder-cross-arm': () => [
    floor, head(100, 28), chain([100, 40], [100, 88]), chain([100, 88], [92, FLOOR]), chain([100, 88], [108, FLOOR]),
    chain([100, 50], [128, 56], [80, 56]), chain([100, 50], [72, 66], [112, 54]), arrow('M138 48 L128 56'),
  ],
  'shoulder-shrug-roll': () => [
    floor, head(100, 26), chain([100, 38], [100, 88]), chain([100, 88], [92, FLOOR]), chain([100, 88], [108, FLOOR]),
    chain([78, 48], [122, 48]), chain([78, 48], [70, 74], [72, 94]), chain([122, 48], [130, 74], [128, 94]),
    arrow('M60 52 Q52 36 66 30'), arrow('M140 52 Q148 36 134 30'),
  ],
  'shoulder-overhead-triceps': () => [
    floor, head(100, 28), chain([100, 40], [100, 88]), chain([100, 88], [92, FLOOR]), chain([100, 88], [108, FLOOR]),
    chain([100, 50], [116, 36], [96, 40]), chain([100, 50], [76, 54], [112, 34]),
  ],
  'chest-doorway': () => [
    `<polyline class="prop" points="30,${FLOOR} 30,16 170,16 170,${FLOOR}"/>`, floor,
    head(100, 36), chain([100, 48], [100, 94]), chain([100, 94], [84, FLOOR]), chain([100, 94], [122, FLOOR]),
    chain([100, 58], [60, 58], [34, 40]), chain([100, 58], [140, 58], [166, 40]), arrow('M100 22 L100 30'),
  ],
  'chest-clasp-back': () => [
    floor, head(96, 28), chain([100, 40], [100, 88]), chain([100, 88], [92, FLOOR]), chain([100, 88], [108, FLOOR]),
    chain([100, 50], [108, 74], [122, 96]), chain([100, 50], [104, 76], [122, 96]), arrow('M130 56 L134 40'),
  ],
  'chest-hands-behind-head-breathing': () => [
    floor, head(100, 30), chain([100, 42], [100, 90]), chain([100, 90], [92, FLOOR]), chain([100, 90], [108, FLOOR]),
    chain([100, 52], [66, 56], [88, 34]), chain([100, 52], [134, 56], [112, 34]), arrow('M56 70 L48 76'), arrow('M144 70 L152 76'),
  ],
  'back-cat-cow': () => [
    floor, head(142, 84), chain([134, 92], [112, 70], [70, 74]), chain([70, 74], [64, FLOOR]),
    chain([70, 74], [84, 96], [84, FLOOR]), chain([128, 94], [132, FLOOR]), arrow('M90 56 Q106 46 120 58'),
  ],
  'back-clasp-round': () => [
    floor, head(104, 44), chain([92, 90], [92, 58], [100, 52]), chain([92, 90], [84, FLOOR]), chain([92, 90], [102, FLOOR]),
    chain([96, 62], [122, 60], [140, 58]), arrow('M150 58 L162 58'), arrow('M80 56 Q76 70 82 82'),
  ],
  'back-seated-twist': () => [
    seated(), head(78, 42), chain([78, 98], [78, 56]), chain([78, 98], [115, 98], [115, FLOOR]),
    chain([66, 62], [90, 62]), chain([66, 62], [56, 74], [58, 56]), chain([90, 62], [100, 76], [62, 80]),
    arrow('M96 38 Q112 44 112 58'),
  ],
  'waist-knee-to-chest': () => [
    floor, head(36, 128), chain([48, 134], [98, 134]), chain([98, 134], [150, FLOOR - 2]),
    chain([98, 134], [112, 104], [92, 106]), chain([62, 132], [84, 112], [106, 108]), arrow('M122 90 Q112 84 108 94'),
  ],
  'waist-lying-twist': () => [
    floor, head(36, 128), chain([48, 134], [98, 134]), chain([60, 134], [36, 112], [14, 112]),
    chain([60, 134], [84, 134], [150, 142]), chain([98, 134], [120, 108], [150, 138]),
    chain([98, 134], [116, 104], [140, 132]), arrow('M120 90 Q150 96 160 124'),
  ],
  'waist-prone-press': () => [
    floor, head(54, 96), chain([66, 112], [160, 136]), chain([160, 136], [186, 140]),
    chain([70, 118], [66, 138], [88, 140]), arrow('M40 70 L40 82'),
  ],
  'hip-figure-four': () => [
    floor, head(36, 128), chain([48, 134], [98, 134]), chain([98, 134], [116, 104], [124, 128]),
    chain([98, 134], [122, 112], [150, 112], [150, 130]), chain([60, 134], [76, 134]), arrow('M150 98 L150 88'),
  ],
  'hip-seated-figure-four': () => [
    seated(), head(100, 56), chain([78, 98], [78, 66], [92, 58]), chain([78, 98], [112, 98], [112, FLOOR]),
    chain([78, 98], [118, 86], [90, 86]), chain([84, 62], [110, 76], [118, 84]), arrow('M130 70 L124 80'),
  ],
  'hip-pigeon': () => [
    floor, head(100, 30), chain([100, 42], [100, 100]), chain([100, 100], [138, 122], [112, 134]),
    chain([100, 100], [60, 134], [30, 136]), chain([100, 52], [94, 82], [100, 134]), arrow('M118 40 Q130 54 124 70'),
  ],
  'leg-quad-standing': () => [
    floor, wall(150), head(100, 28), chain([100, 40], [100, 88]), chain([100, 88], [100, FLOOR]),
    chain([100, 88], [104, 114], [72, 118]), chain([100, 50], [92, 76], [74, 116]), chain([100, 50], [126, 54], [150, 52]),
    arrow('M60 108 L66 100'),
  ],
  'leg-hamstring-seated': () => [
    seated(), head(100, 52), chain([78, 98], [78, 64], [96, 56]), chain([78, 98], [118, 98], [120, 98]),
    chain([78, 98], [150, 98]), chain([84, 66], [122, 76], [146, 92]), arrow('M150 120 L162 120'),
  ],
  'thigh-inner-seated': () => [
    chairFront, head(100, 30), chain([100, 42], [100, 102]), chain([80, 56], [120, 56]),
    chain([100, 102], [66, 112], [58, FLOOR]), chain([100, 102], [134, 112], [142, FLOOR]),
    chain([80, 56], [66, 84], [70, 108]), chain([120, 56], [134, 84], [130, 108]), arrow('M56 98 L46 104'), arrow('M144 98 L154 104'),
  ],
  'leg-calf-wall': () => [
    floor, wall(160), head(120, 36), chain([112, 48], [96, 96]), chain([96, 96], [110, 118], [106, FLOOR]),
    chain([96, 96], [60, FLOOR - 2]), chain([114, 58], [140, 62], [158, 60]), arrow('M70 120 L58 130'),
  ],
  'calf-seated-stretch': () => [
    floor, head(60, 64), chain([52, 130], [56, 76]), chain([52, 130], [120, 130]), chain([52, 130], [80, 108], [86, FLOOR - 2]),
    chain([58, 88], [104, 104], [128, 120]), chain([128, 130], [140, 112]), arrow('M150 100 L160 90'),
  ],
  'calf-shin-standing': () => [
    floor, wall(160), head(110, 28), chain([110, 40], [108, 88]), chain([108, 88], [112, FLOOR]),
    chain([108, 88], [100, 116], [84, 130], [70, 138]), chain([110, 50], [136, 54], [158, 50]), arrow('M60 124 L52 134'),
  ],
  'foot-sole-seated': () => [
    seated(), head(100, 54), chain([78, 98], [78, 64], [90, 58]), chain([78, 98], [114, 98], [114, FLOOR]),
    chain([78, 98], [118, 88], [96, 84]), chain([84, 66], [102, 76], [100, 84]), arrow('M80 76 L72 70'),
  ],
  'foot-sole-standing': () => [
    floor, wall(160), head(110, 28), chain([110, 40], [108, 88]), chain([108, 88], [112, FLOOR]),
    chain([108, 88], [92, 116], [78, 136], [86, 140]), chain([110, 50], [136, 54], [158, 50]), arrow('M70 122 L62 130'),
  ],
  'ankle-rotation-seated': () => [
    seated(), head(78, 44), chain([78, 98], [78, 58]), chain([78, 98], [112, 98], [140, 86]),
    chain([84, 64], [108, 78], [128, 92]), `<circle cx="148" cy="88" r="12" class="arrow" fill="none" stroke-dasharray="3 3"/>`,
    chain([78, 98], [100, 100], [112, FLOOR]),
  ],
  'arm-wrist-inner': () => [
    seated(), head(88, 42), chain([78, 56], [78, 98]), chain([78, 98], [115, 98], [115, FLOOR]),
    chain([78, 62], [118, 62], [118, 44]), chain([78, 68], [104, 74], [122, 50]), arrow('M138 40 L126 40'),
  ],
  'arm-wrist-outer': () => [
    seated(), head(88, 42), chain([78, 56], [78, 98]), chain([78, 98], [115, 98], [115, FLOOR]),
    chain([78, 62], [118, 62], [120, 80]), chain([78, 68], [104, 52], [124, 70]), arrow('M138 68 L136 84'),
  ],
  'arm-wrist-finger-release': () => [
    chairFront, head(100, 28), chain([100, 40], [100, 102]), chain([100, 102], [92, FLOOR]), chain([100, 102], [108, FLOOR]),
    chain([80, 50], [120, 50]), chain([80, 50], [66, 74], [84, 84]), chain([120, 50], [134, 74], [116, 84]),
    `<circle cx="84" cy="84" r="10" class="arrow" fill="none" stroke-dasharray="3 3"/>`,
    `<circle cx="116" cy="84" r="10" class="arrow" fill="none" stroke-dasharray="3 3"/>`,
  ],
};

const wrap = (alt, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" role="img" aria-label="${alt.replace(/"/g, '&quot;')}">
<defs>
<marker id="ah" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#ff5a5a"/></marker>
<pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#1d4a6e" stroke-width=".4" opacity=".5"/></pattern>
<pattern id="dots" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".6" fill="#9ff7ff"/></pattern>
<linearGradient id="body" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="150"><stop offset="0" stop-color="#12708f"/><stop offset="1" stop-color="#0a3d5c"/></linearGradient>
<radialGradient id="bg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#0e3a5c"/><stop offset="1" stop-color="#071a2e"/></radialGradient>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<style>polyline{fill:none;stroke-linecap:round;stroke-linejoin:round}.hl-out{stroke:#6ff0ff;fill:#6ff0ff}.hl-in{stroke:url(#body);fill:url(#body)}.hl-dots{stroke:url(#dots);fill:url(#dots)}.prop{fill:none;stroke:#3f86b0;stroke-width:2.5;stroke-linecap:round}.wall{stroke-width:5}.arrow{fill:none;stroke:#ff5a5a;stroke-width:2.5;stroke-linecap:round}</style>
<rect width="200" height="160" fill="url(#bg)"/><rect width="200" height="160" fill="url(#grid)"/>
${body.join('\n')}
</svg>
`;

mkdirSync(outDir, { recursive: true });
const missing = [];
let n = 0;
for (const bp of seed.body_parts) {
  for (const st of bp.stretches) {
    const base = st.image_url.replace(/^\/images\//, '').replace(/\.[a-z]+$/i, '');
    if (!P[base]) { missing.push(base); continue; }
    writeFileSync(resolve(outDir, `${base}.svg`), wrap(st.image_alt, person(base, P[base]())));
    n++;
  }
}
console.log(`SVG ${n}개 생성${missing.length ? `, 정의 없음: ${missing.join(', ')}` : ''}`);
