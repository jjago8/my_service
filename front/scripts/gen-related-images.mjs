// 연관 부위 설명용 근육 그림(SVG) 생성. 사용: node scripts/gen-related-images.mjs
// 몸 틀 6종(상체 뒷모습/앞모습, 허리·골반·허벅지 뒷모습, 허벅지 앞모습, 다리 뒷모습, 종아리·발 옆모습)에
// 근육 몇 개를 색칠해 public/images/related/*.svg 로 쓴다. 단순화한 도식이며 사진·도감 그림을 복제하지 않는다.
import fs from 'node:fs';
const OUT = new URL('../public/images/related/', import.meta.url);
fs.mkdirSync(OUT, { recursive: true });
const f = (n) => Math.round(n * 10) / 10;
const LINE = '#7a6d60';
const FONT = "font-family=\"system-ui,'Malgun Gothic',sans-serif\"";
const mirror = (s) => `<g transform="translate(320 0) scale(-1 1)">${s}</g>`;

// 근육 색
const C = {
  trap: ['#e8998a', '#b5624f'], lev: ['#58b36f', '#2f7d46'], rhMin: ['#6bbbea', '#2b7fb5'], rhMaj: ['#4a97d6', '#2b6fa8'],
  lat: ['#e6cd5a', '#a88f1f'], delt: ['#f0a35e', '#b86a1c'], infra: ['#b48ad6', '#7b4fa3'], tri: ['#e48fb8', '#b0457f'],
  erec: ['#6fc7b0', '#2f8f78'], ql: ['#c6a0e0', '#8a55b3'], glMax: ['#e8998a', '#b5624f'], glMed: ['#f0a35e', '#b86a1c'],
  pir: ['#6bbbea', '#2b7fb5'], hamL: ['#f2a65a', '#b86a1c'], hamM: ['#e58a4d', '#a8501a'], pec: ['#e8998a', '#b5624f'],
  pecMin: ['#6bbbea', '#2b7fb5'], psoas: ['#6bbbea', '#2b7fb5'], rect: ['#f2c14e', '#b58a10'], gas: ['#e8998a', '#b5624f'],
  ach: ['#f3e9c4', '#a89860'], fascia: ['#6bbbea', '#2b7fb5'], sol: ['#e6cd5a', '#a88f1f'],
};

class B {
  constructor(p) { this.p = p; this.defs = []; this.n = 0; }
  // 근육 한 덩어리. fib = 섬유 방향 선들(path 요소 문자열)
  m(d, [fill, stroke], fib = '', op = 0.9) {
    let g = `<path d="${d}" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="1.1"/>`;
    if (fib) {
      const id = `${this.p}c${this.n++}`;
      this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
      g += `<g clip-path="url(#${id})" stroke="${stroke}" stroke-opacity=".42" stroke-width=".8" fill="none">${fib}</g>`;
    }
    return g;
  }
}
const fan = (x0, y0, x1, y1, n, dx0, dy0, dx1, dy1) => { // 시작선(x0,y0→x1,y1)을 n등분해 각 점에서 끝선으로 가는 선들
  let s = '';
  for (let i = 0; i <= n; i++) { const t = i / n; s += `<path d="M${f(x0 + (x1 - x0) * t)} ${f(y0 + (y1 - y0) * t)} L${f(dx0 + (dx1 - dx0) * t)} ${f(dy0 + (dy1 - dy0) * t)}"/>`; }
  return s;
};
const label = ({ t, x, y, anchor = 'start', from, to }) =>
  `<path d="M${from[0]} ${from[1]} L${to[0]} ${to[1]}" stroke="#1f2933" stroke-width="1" fill="none"/>` +
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="12" font-weight="700" fill="#1f2933" ${FONT}>${t}</text>`;
const wrap = ({ p, w = 320, h, aria, defs, body, labels = [], caption = '뒷모습 · 단순화한 도식', fadeFrom }) => {
  const fade = fadeFrom ? `<rect y="${fadeFrom}" width="${w}" height="${h - fadeFrom}" fill="url(#${p}fade)"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${aria}">
<defs>
<linearGradient id="${p}skin" gradientUnits="userSpaceOnUse" x1="84" y1="0" x2="236" y2="0"><stop offset="0" stop-color="#c9bba9"/><stop offset=".5" stop-color="#e9dfd3"/><stop offset="1" stop-color="#c9bba9"/></linearGradient>
<linearGradient id="${p}arm" gradientUnits="userSpaceOnUse" x1="58" y1="0" x2="92" y2="0"><stop offset="0" stop-color="#c2b3a0"/><stop offset=".6" stop-color="#e2d7ca"/><stop offset="1" stop-color="#d3c6b6"/></linearGradient>
<linearGradient id="${p}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
${defs.join('\n')}
</defs>
<rect width="${w}" height="${h}" fill="#fff"/>
<g stroke-linejoin="round" stroke-linecap="round">${body}</g>
${fade}
<g>${labels.map(label).join('')}<text x="4" y="${h - 6}" font-size="8.5" fill="#616e7c" ${FONT}>${caption}</text></g>
</svg>
`;
};
const save = (name, svg) => fs.writeFileSync(new URL(name, OUT), svg);

/* ================= 상체 뒷모습 ================= */
const BU = {
  trap: 'M160 52 C155 58 151 68 148 76 C146 85 122 90 95 99 C92 102 93 106 97 111 L132 124 C140 150 151 186 160 214 Z',
  trapUpper: 'M160 52 C155 58 151 68 148 76 C146 85 122 90 95 99 C92 102 93 106 97 109 L160 88 Z',
  trapMidLow: 'M160 88 L97 109 L97 111 L132 124 C140 150 151 186 160 214 Z',
  lev: 'M150 61 L155 66 C151 82 145 96 140 110 L130 106 C138 92 144 76 150 61 Z',
  rhMin: 'M159 83 L160 96 L134 125 L131 114 Z',
  rhMaj: 'M160 105 L160 140 L129 168 L131 127 Z',
  lat: 'M160 150 C144 152 126 158 108 156 C100 153 94 149 90 144 C94 170 102 204 112 228 C128 236 144 240 160 238 Z',
  delt: 'M95 100 C78 97 62 109 60 130 C60 140 62 148 66 154 C78 150 90 140 94 124 C96 114 96 106 95 100 Z',
  infra: 'M131 126 L100 112 C99 124 102 136 110 148 L130 152 Z',
  tri: 'M66 154 C60 162 58 170 60 182 L84 182 C86 168 88 154 90 142 C82 148 74 152 66 154 Z',
  erec: 'M154 98 C151 140 150 190 151 240 L141 240 C141 190 142 140 146 100 Z',
  ql: 'M141 200 L124 206 L126 236 L141 236 Z',
};
const BUfib = {
  trap: () => { let s = ''; for (let i = 0; i <= 14; i++) { const y = 58 + i * 11, u = i / 14; s += `<path d="M160 ${y} L${f(96 + 36 * u)} ${f(102 + 20 * u)}"/>`; } return s; },
  trapUpper: () => { let s = ''; for (let i = 0; i <= 6; i++) { const y = 56 + i * 5; s += `<path d="M160 ${y} L${f(96 + i * 2)} ${f(100 + i * 1.4)}"/>`; } return s; },
  trapMidLow: () => { let s = ''; for (let i = 0; i <= 10; i++) { const y = 90 + i * 12, u = i / 10; s += `<path d="M160 ${y} L${f(97 + 35 * u)} ${f(110 + 14 * u)}"/>`; } return s; },
  lev: () => { let s = ''; for (let i = 0; i <= 4; i++) s += `<path d="M${f(150 + i * 1.3)} ${f(61 + i * 1.2)} L${f(130 + i * 2.5)} ${f(106 + i)}"/>`; return s; },
  rhMin: () => fan(160, 84, 160, 96, 3, 132, 114, 134, 125),
  rhMaj: () => fan(160, 105, 160, 140, 8, 130, 127, 129, 168),
  lat: () => fan(160, 152, 160, 238, 8, 94, 146, 112, 226),
  delt: () => fan(96, 102, 66, 150, 5, 70, 112, 72, 138),
  infra: () => fan(130, 128, 128, 152, 6, 102, 114, 106, 146),
  tri: () => fan(66, 154, 88, 144, 4, 62, 182, 84, 182),
  erec: () => { let s = ''; for (let i = 0; i <= 4; i++) s += `<path d="M${f(143 + i * 2.5)} 238 L${f(144 + i * 2.5)} 104"/>`; return s; },
  ql: () => fan(141, 202, 141, 236, 4, 125, 208, 127, 234),
};
const BUcol = { trap: C.trap, trapUpper: C.trap, trapMidLow: C.trap, lev: C.lev, rhMin: C.rhMin, rhMaj: C.rhMaj, lat: C.lat, delt: C.delt, infra: C.infra, tri: C.tri, erec: C.erec, ql: C.ql };
const BUorder = ['lat', 'ql', 'erec', 'infra', 'tri', 'delt', 'trap', 'trapUpper', 'trapMidLow', 'lev', 'rhMin', 'rhMaj'];

function backUpper({ name, p, aria, left = [], right = [], dashed = null, labels, caption }) {
  const b = new B(p);
  const layer = (keys) => BUorder.filter((k) => keys.includes(k)).map((k) => b.m(BU[k], BUcol[k], BUfib[k]())).join('');
  let vert = '';
  for (let y = 84; y <= 252; y += 11) vert += `<ellipse cx="160" cy="${y}" rx="${y < 100 ? 3.8 : 3.2}" ry="2.6"/>`;
  const scap = `<path d="M132 103 C121 103 110 105 100 111 C98 122 101 136 109 149 C115 159 122 167 128 170 C131 169 131 160 131 148 L132 123 Z" fill="#ece6dd" stroke="${LINE}" stroke-width="1"/><path d="M132 122 Q112 112 96 104 C92 100 94 97 98 98" stroke="${LINE}" stroke-width="1.1" fill="none"/>`;
  const iliac = 'M110 238 Q132 226 156 250 L150 264 Q146 302 128 314 Q106 298 104 268 Z';
  const armShape = `<path d="M92 100 C76 98 62 110 60 132 C58 148 58 164 60 180 L84 180 C86 166 88 152 90 140 C91 125 93 112 92 100 Z" fill="url(#${p}arm)" stroke="${LINE}" stroke-width="1.1"/><path d="M64 122 Q80 106 91 122" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>`;
  const body = `
<path d="M147 54 L145 80 C130 86 108 92 94 100 C84 106 86 128 90 144 C94 168 104 200 112 232 C108 248 100 262 104 284 C108 304 124 318 160 322 C196 318 212 304 216 284 C220 262 212 248 208 232 C216 200 226 168 230 144 C234 128 236 106 226 100 C212 92 190 86 175 80 L173 54 Z" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/>
${armShape}${mirror(armShape)}
<path d="M134 38 C132 14 146 2 160 2 C174 2 188 14 186 38 C186 52 176 60 170 60 L150 60 C144 60 134 52 134 38 Z" fill="#e2d6c9" stroke="${LINE}" stroke-width="1.2"/>
<ellipse cx="132.5" cy="40" rx="4" ry="8" fill="#d9cbbc" stroke="${LINE}"/><ellipse cx="187.5" cy="40" rx="4" ry="8" fill="#d9cbbc" stroke="${LINE}"/>
<path d="M142 47 Q160 54 178 47 M149 62 Q146 72 144 82 M171 62 Q174 72 176 82" fill="none" stroke="#8b7d6e" stroke-width=".8" stroke-opacity=".6"/>
<path d="M150 120 Q147 180 148 236 M170 120 Q173 180 172 236" fill="none" stroke="#8b7d6e" stroke-width=".8" stroke-opacity=".5"/>
<path d="${iliac}" fill="#ece6dd" stroke="${LINE}"/><path d="${iliac}" transform="translate(320 0) scale(-1 1)" fill="#ece6dd" stroke="${LINE}"/>
<path d="M147 264 L173 264 L160 308 Z" fill="#f4efe8" stroke="${LINE}"/>
<g fill="#f4efe8" stroke="${LINE}" stroke-width=".8">${vert}</g>
${scap}${mirror(scap)}
${layer(left)}
${mirror((dashed ? `<path d="${BU[dashed]}" fill="none" stroke="#b5624f" stroke-width=".9" stroke-dasharray="3 2.5" stroke-opacity=".7"/>` : '') + layer(right))}`;
  save(name, wrap({ p, h: 300, aria, defs: b.defs, body, labels, caption, fadeFrom: 244 }));
}

/* ================= 상체 앞모습 ================= */
const FU = {
  pecMajor: 'M158 90 C144 85 128 85 114 90 C104 96 98 106 96 118 C110 124 134 138 158 152 Z',
  pecMinor: 'M138 112 L140 138 L108 96 L104 103 Z',
  delt: 'M116 86 C102 84 90 92 86 108 C84 122 86 136 90 148 C98 140 100 124 100 112 C102 102 108 94 116 86 Z',
  trapSlope: 'M150 62 C147 76 130 84 108 90 L104 86 C124 78 138 70 148 56 Z',
};
function frontUpper({ name, p, aria, left = [], right = [], dashed = null, labels, caption = '앞모습 · 단순화한 도식' }) {
  const b = new B(p);
  const col = { pecMajor: C.pec, pecMinor: C.pecMin, delt: C.delt, trapSlope: C.trap };
  const fib = {
    pecMajor: () => fan(158, 92, 158, 150, 8, 98, 118, 98, 120),
    pecMinor: () => fan(138, 112, 140, 138, 4, 108, 98, 106, 102),
    delt: () => fan(112, 88, 92, 146, 5, 92, 108, 96, 124),
    trapSlope: () => fan(149, 58, 148, 72, 4, 108, 88, 106, 90),
  };
  const order = ['trapSlope', 'delt', 'pecMajor', 'pecMinor'];
  const layer = (keys) => order.filter((k) => keys.includes(k)).map((k) => b.m(FU[k], col[k], fib[k]())).join('');
  const arm = `<path d="M92 100 C76 98 62 110 60 132 C58 148 58 164 60 180 L84 180 C86 166 88 152 90 140 C91 125 93 112 92 100 Z" fill="url(#${p}arm)" stroke="${LINE}" stroke-width="1.1"/>`;
  const body = `
<path d="M147 54 L145 80 C130 86 108 92 94 100 C84 106 86 128 90 144 C94 168 104 200 112 232 L116 272 L204 272 L208 232 C216 200 226 168 230 144 C234 128 236 106 226 100 C212 92 190 86 175 80 L173 54 Z" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/>
${arm}${mirror(arm)}
<path d="M134 38 C132 14 146 2 160 2 C174 2 188 14 186 38 C186 52 178 62 160 64 C142 62 134 52 134 38 Z" fill="#e2d6c9" stroke="${LINE}" stroke-width="1.2"/>
<ellipse cx="132.5" cy="40" rx="4" ry="8" fill="#d9cbbc" stroke="${LINE}"/><ellipse cx="187.5" cy="40" rx="4" ry="8" fill="#d9cbbc" stroke="${LINE}"/>
<path d="M141 40 Q146 37 151 40 M169 40 Q174 37 179 40 M152 52 Q160 56 168 52" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>
<path d="M142 60 L158 84 M178 60 L162 84" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".6"/>
<path d="M158 85 C142 79 124 81 106 90 M162 85 C178 79 196 81 214 90" fill="none" stroke="${LINE}" stroke-width="1.2"/>
<path d="M160 86 L160 160 M160 120 C140 122 122 130 106 146 M160 120 C180 122 198 130 214 146 M160 138 C142 142 126 152 112 168 M160 138 C178 142 194 152 208 168" fill="none" stroke="#8b7d6e" stroke-width=".8" stroke-opacity=".45"/>
${layer(left)}
${mirror((dashed ? `<path d="${FU[dashed]}" fill="none" stroke="#b5624f" stroke-width=".9" stroke-dasharray="3 2.5" stroke-opacity=".7"/>` : '') + layer(right))}`;
  save(name, wrap({ p, h: 272, aria, defs: b.defs, body, labels, caption, fadeFrom: 214 }));
}

/* ================= 허리·골반·허벅지 (뒤/앞) 공통 윤곽 ================= */
// 왼쪽 반 윤곽(열린 선)과 안쪽 허벅지 선. 오른쪽은 거울.
const LO_OUT = 'M118 0 C113 20 106 42 99 64 C92 86 87 108 87 130 C87 152 92 172 100 188 C102 218 104 276 111 330';
const LO_IN = 'M156 330 C157 290 157 230 158 196 C158.5 184 160 176 160 176';
const LO_FILL = `${LO_OUT} L156 330 C157 290 157 230 158 196 C158.5 184 160 176 160 176 L160 0 Z`;
const lowerSkin = (p) => `<path d="${LO_FILL}" fill="url(#${p}skin)"/>${mirror(`<path d="${LO_FILL}" fill="url(#${p}skin)"/>`)}` +
  `<g fill="none" stroke="${LINE}" stroke-width="1.2"><path d="${LO_OUT}"/><path d="${LO_IN}"/>${mirror(`<path d="${LO_OUT}"/><path d="${LO_IN}"/>`)}</g>`;

/* ===== 뒷모습 ===== */
const BL = {
  glMed: 'M154 58 C132 50 108 58 97 80 C92 92 90 102 90 110 C104 96 130 88 154 88 Z',
  glMax: 'M158 94 C150 78 130 70 112 76 C98 82 90 104 88 128 C88 154 98 176 116 186 C132 192 148 190 158 186 Z',
  pir: 'M154 98 L158 109 L106 164 L94 152 Z',
  hamL: 'M148 180 C136 196 114 226 104 254 C102 280 108 306 116 328 L128 328 C130 290 136 240 148 180 Z',
  hamM: 'M148 180 C150 220 154 260 154 292 C154 310 152 322 150 328 L130 328 C130 290 136 240 148 180 Z',
};
function backLowerBody(p, left, right, dashed) {
  const b = new B(p);
  const mk = (k) => {
    if (k === 'ham') {
      return b.m(BL.hamL, C.hamL, fan(148, 182, 148, 182, 6, 104, 322, 128, 322)) + b.m(BL.hamM, C.hamM, fan(148, 182, 148, 182, 6, 132, 322, 154, 322));
    }
    const col = { glMed: C.glMed, glMax: C.glMax, pir: C.pir }[k];
    if (k === 'glMax' && !b.shade) { b.shade = true; b.defs.push(`<radialGradient id="${p}sh" cx=".42" cy=".32" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#5a2a20" stop-opacity=".22"/></radialGradient>`); }
    const fib = { glMed: fan(150, 74, 150, 88, 5, 98, 90, 108, 92), glMax: fan(158, 102, 158, 178, 9, 98, 112, 106, 160), pir: fan(152, 98, 156, 108, 3, 104, 150, 102, 154) }[k];
    return b.m(BL[k], col, fib) + (k === 'glMax' ? `<path d="${BL.glMax}" fill="url(#${p}sh)"/>` : '');
  };
  const order = ['glMed', 'glMax', 'pir', 'ham'];
  const layer = (keys) => order.filter((k) => keys.includes(k)).map(mk).join('');
  let vert = '';
  for (let y = 4; y <= 104; y += 11) vert += `<ellipse cx="160" cy="${y}" rx="3.4" ry="2.6"/>`;
  const sk = `${lowerSkin(p)}
<path d="M100 186 C118 197 142 198 158 190 M220 186 C202 197 178 198 162 190 M160 106 L160 190" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>
<path d="M110 32 C124 27 142 34 156 52 M210 32 C196 27 178 34 164 52" fill="none" stroke="${LINE}" stroke-width="1.1"/>
<ellipse cx="95" cy="148" rx="7" ry="9" fill="#f4efe8" fill-opacity=".8" stroke="${LINE}" stroke-width=".8"/><ellipse cx="225" cy="148" rx="7" ry="9" fill="#f4efe8" fill-opacity=".8" stroke="${LINE}" stroke-width=".8"/>
<path d="M146 62 L174 62 L160 118 Z" fill="#f4efe8" stroke="${LINE}"/><path d="M155 118 L165 118 L160 132 Z" fill="#ece6dd" stroke="${LINE}" stroke-width=".8"/><circle cx="146" cy="62" r="2" fill="#bba"/><circle cx="174" cy="62" r="2" fill="#bba"/>
<g fill="#f4efe8" stroke="${LINE}" stroke-width=".8">${vert}</g>`;
  const body = sk + layer(left) + mirror((dashed ? `<path d="${BL[dashed]}" fill="none" stroke="#b5624f" stroke-width=".9" stroke-dasharray="3 2.5" stroke-opacity=".7"/>` : '') + layer(right));
  return { body, defs: b.defs };
}
function backLower({ name, p, aria, left = [], right = [], dashed = null, labels, caption, h = 330, fadeFrom = 290 }) {
  const { body, defs } = backLowerBody(p, left, right, dashed);
  save(name, wrap({ p, h, aria, defs, body, labels, caption, fadeFrom }));
}

/* ===== 앞모습 ===== */
const FL = {
  psoas: 'M138 6 C134 40 128 80 126 112 C125 132 122 150 118 170 L129 174 C135 152 141 122 145 92 C149 60 151 30 152 6 Z',
  rect: 'M130 84 C122 122 120 180 120 240 C120 280 121 310 123 330 L141 330 C141 310 142 280 142 240 C142 180 140 122 136 84 Z',
  vastusL: 'M121 100 C106 130 100 180 102 240 C104 290 108 318 112 330 L123 330 C122 300 120 262 120 222 C120 172 122 132 126 100 Z',
  vastusM: 'M138 176 C150 194 156 244 155 292 L152 330 L141 330 C142 290 142 240 138 176 Z',
};
function frontLowerBody(p, left, right) {
  const b = new B(p);
  const col = { psoas: C.psoas, rect: C.rect, quads: C.hamL };
  const mk = (k) => {
    if (k === 'quads') return b.m(FL.vastusL, C.hamL, fan(121, 106, 121, 106, 5, 104, 326, 118, 326)) + b.m(FL.vastusM, C.hamL, fan(138, 178, 138, 178, 5, 142, 326, 154, 326));
    if (k === 'rect') return b.m(FL.rect, C.rect, fan(130, 86, 136, 86, 5, 123, 326, 141, 326));
    return b.m(FL.psoas, C.psoas, fan(138, 8, 152, 8, 6, 119, 170, 129, 174));
  };
  const order = ['quads', 'rect', 'psoas'];
  const layer = (keys) => order.filter((k) => keys.includes(k)).map(mk).join('');
  const sk = `${lowerSkin(p)}
<path d="M112 38 C124 36 134 50 142 72 M208 38 C196 36 186 50 178 72" fill="none" stroke="${LINE}" stroke-width="1.1"/>
<path d="M114 62 C128 80 146 98 160 106 M206 62 C192 80 174 98 160 106 M160 106 L160 176" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>
<circle cx="112" cy="58" r="2.2" fill="#bba"/><circle cx="208" cy="58" r="2.2" fill="#bba"/>`;
  return { body: sk + layer(left) + mirror(layer(right)), defs: b.defs };
}
function frontLower({ name, p, aria, left = [], right = [], labels, caption }) {
  const { body, defs } = frontLowerBody(p, left, right);
  save(name, wrap({ p, h: 330, aria, defs, body, labels, caption: caption ?? '앞모습 · 단순화한 도식', fadeFrom: 290 }));
}

/* ================= 다리 뒷모습 ================= */
function legBack({ name, p, aria, labels, caption }) {
  const b = new B(p);
  const leg = 'M95 18 C92 50 94 100 102 140 C98 160 90 182 90 205 C92 235 102 262 105 292 C104 310 102 328 106 338 C112 346 128 346 134 338 C136 326 136 312 134 294 C138 262 148 236 148 206 C148 184 142 164 138 148 C142 110 150 60 149 18 C136 12 108 12 95 18 Z';
  const hamL = 'M138 24 C124 40 108 62 101 90 C99 112 102 130 107 144 L120 146 C126 112 132 66 138 24 Z';
  const hamM = 'M138 24 C146 50 150 86 146 112 C144 126 140 138 136 146 L120 146 C126 112 132 66 138 24 Z';
  const gasL = 'M107 152 C97 170 91 194 93 218 C96 238 108 254 119 264 L120 164 Z';
  const gasM = 'M134 152 C146 168 149 192 146 218 C143 238 130 254 120 264 L120 164 Z';
  const ach = 'M116 262 L124 262 L125 300 C125 314 124 324 123 332 L117 332 C116 324 115 314 115 300 Z';
  const lg = `<path d="${leg}" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/><path d="M103 148 C114 157 128 157 138 148" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>` +
    b.m(hamL, C.hamL, fan(138, 26, 138, 26, 6, 102, 142, 120, 144)) + b.m(hamM, C.hamM, fan(138, 26, 138, 26, 6, 148, 100, 122, 144)) +
    b.m(gasL, C.gas, fan(107, 154, 120, 164, 5, 96, 218, 118, 260)) + b.m(gasM, C.gas, fan(120, 164, 134, 154, 5, 120, 260, 146, 218)) + b.m(ach, C.ach);
  save(name, wrap({ p, h: 360, aria, defs: b.defs, body: `${lg}${mirror(lg)}`, labels, caption: caption ?? '뒷모습 · 단순화한 도식', fadeFrom: 0 && 0 }));
}

/* ================= 종아리·발 옆모습 ================= */
function calfFoot({ name, p, aria, labels, caption }) {
  const b = new B(p);
  const leg = 'M94 0 C92 8 90 20 88 40 C84 80 94 120 104 146 C108 170 110 196 108 214 C104 232 100 250 102 264 C104 276 114 282 128 282 C150 282 156 270 174 270 C196 270 214 282 238 282 C256 282 266 274 264 262 C262 250 248 242 224 236 C198 230 176 222 160 212 C152 206 150 198 150 188 C152 160 154 120 152 90 C150 50 152 20 150 0 Z';
  const gas = 'M96 6 C84 36 84 76 94 110 C100 132 106 150 108 166 L118 166 C124 140 136 100 146 60 C150 40 150 20 148 6 Z';
  const ach = 'M107 162 L118 164 L116 226 C114 238 110 244 106 248 L104 240 C106 222 108 190 107 162 Z';
  const calc = 'M104 238 C100 252 104 270 118 274 L140 274 C130 264 126 250 128 238 Z';
  const fas = 'M112 268 C130 272 150 258 168 258 C192 258 212 270 236 272 L236 278 C212 276 192 264 168 265 C150 266 130 280 112 276 Z';
  const body = `<path d="${leg}" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/>
<path d="${calc}" fill="#f4efe8" stroke="${LINE}" stroke-opacity=".7"/>
<path d="M150 200 C142 208 138 222 142 236" fill="none" stroke="#8b7d6e" stroke-width=".8" stroke-opacity=".5"/>` +
    b.m(gas, C.gas, fan(98, 8, 148, 8, 8, 108, 160, 118, 160)) + b.m(ach, C.ach) + b.m(fas, C.fascia, fan(112, 270, 236, 272, 9, 112, 276, 236, 278));
  save(name, wrap({ p, h: 300, aria, defs: b.defs, body, labels, caption: caption ?? '옆모습 · 단순화한 도식' }));
}


/* ================= 14장 ================= */
const L = (t, x, y, from, to, anchor) => ({ t, x, y, from, to, anchor });
const LEFT = (t, y, tx, ty) => L(t, 4, y - 4, [52, y - 6], [tx, ty]);
const RIGHT = (t, y, tx, ty) => { const w = t.length * 12.5 + 6; return L(t, 316, y - 4, [316 - w - 2, y - 6], [tx, ty], 'end'); };

// 1 목>등 (기존 샘플과 같은 구성)
backUpper({ name: 'neck-back-muscles.svg', p: 'a', aria: '뒷모습에서 목과 날개뼈를 잇는 근육: 승모근, 견갑거근, 소능형근, 대능형근, 광배근 위치', left: ['lat', 'trap'], right: ['lev', 'rhMin', 'rhMaj'], dashed: 'trap',
  labels: [LEFT('승모근', 50, 118, 94), LEFT('광배근', 210, 108, 204), RIGHT('견갑거근', 48, 176, 82), RIGHT('소능형근', 100, 174, 108), RIGHT('대능형근', 152, 174, 140)], caption: '뒷모습 · 단순화한 도식 (점선: 걷어낸 승모근 자리)' });
// 2 목>어깨
backUpper({ name: 'neck-shoulder-back.svg', p: 'b', aria: '뒷모습에서 목과 어깨를 잇는 근육: 승모근 윗부분과 견갑거근 위치', left: ['trapUpper'], right: ['lev'], dashed: 'trapUpper',
  labels: [LEFT('승모근 윗부분', 50, 118, 90), RIGHT('견갑거근', 62, 176, 88)], caption: '뒷모습 · 단순화한 도식 (점선: 걷어낸 승모근 자리)' });
// 3 어깨>등, 가슴>등
backUpper({ name: 'scapula-back.svg', p: 'c', aria: '뒷모습에서 날개뼈를 잡아 주는 근육: 승모근 중·하부와 능형근 위치', left: ['trapMidLow'], right: ['rhMin', 'rhMaj'], dashed: 'trapMidLow',
  labels: [LEFT('승모근 중·하부', 70, 120, 130), RIGHT('소능형근', 100, 174, 108), RIGHT('대능형근', 152, 174, 140)], caption: '뒷모습 · 단순화한 도식 (점선: 걷어낸 승모근 자리)' });
// 4 어깨>팔
backUpper({ name: 'arm-shoulder-back.svg', p: 'd', aria: '뒷모습에서 어깨에서 팔로 이어지는 근육: 삼각근과 상완삼두근 위치', left: ['delt', 'tri'], right: [],
  labels: [LEFT('삼각근', 100, 70, 124), LEFT('삼두근', 190, 70, 166)] });
// 5 팔>어깨
backUpper({ name: 'shoulder-arm-back.svg', p: 'e', aria: '뒷모습에서 어깨와 날개뼈 주변 근육: 삼각근과 극하근 위치', left: ['delt', 'infra'], right: ['delt'],
  labels: [LEFT('삼각근', 100, 70, 124), LEFT('극하근', 190, 112, 140)] });
// 6 허리>등
backUpper({ name: 'midback-back.svg', p: 'g', aria: '뒷모습에서 등과 허리를 잇는 근육: 광배근과 척추기립근 위치', left: ['lat'], right: ['erec'],
  labels: [LEFT('광배근', 210, 108, 204), RIGHT('척추기립근', 176, 172, 176)] });

// 7 목>가슴, 어깨>가슴, 팔>가슴
frontUpper({ name: 'chest-front.svg', p: 'h', aria: '앞모습에서 가슴 앞쪽 근육: 대흉근과 소흉근 위치', left: ['pecMajor'], right: ['pecMinor'], dashed: 'pecMajor',
  labels: [LEFT('대흉근', 120, 118, 118), RIGHT('소흉근', 100, 192, 110)], caption: '앞모습 · 단순화한 도식 (점선: 걷어낸 대흉근 자리)' });
// 8 등>어깨
frontUpper({ name: 'shoulder-front.svg', p: 'i', aria: '앞모습에서 어깨 앞쪽과 위쪽 근육: 삼각근과 승모근 윗부분 위치', left: ['delt', 'trapSlope'], right: ['delt'],
  labels: [LEFT('승모근 윗부분', 50, 124, 74), LEFT('삼각근', 140, 94, 120)] });

// 9 등>허리
backUpper({ name: 'lumbar-back.svg', p: 'j', aria: '뒷모습에서 등 아래와 허리를 잇는 근육: 광배근, 척추기립근, 요방형근 위치', left: ['lat', 'erec'], right: ['ql', 'erec'],
  labels: [LEFT('광배근', 210, 108, 204), LEFT('척추기립근', 170, 146, 170), RIGHT('요방형근', 215, 187, 218)] });
// 10 허리>엉덩이
backLower({ name: 'glute-back.svg', p: 'k', aria: '뒷모습에서 허리와 엉덩이: 대둔근, 중둔근, 이상근 위치', left: ['glMax'], right: ['glMed', 'pir'], dashed: 'glMax', h: 250, fadeFrom: 206,
  labels: [LEFT('대둔근', 150, 118, 130), RIGHT('중둔근', 70, 200, 82), RIGHT('이상근', 130, 200, 128)], caption: '뒷모습 · 단순화한 도식 (점선: 걷어낸 대둔근 자리)' });
// 11 엉덩이>허벅지, 허벅지>엉덩이
backLower({ name: 'glute-hamstring-back.svg', p: 'l', aria: '뒷모습에서 엉덩이와 허벅지 뒤쪽: 대둔근과 햄스트링 위치', left: ['glMax', 'ham'], right: ['pir', 'ham'], dashed: 'glMax',
  labels: [LEFT('대둔근', 120, 118, 130), LEFT('햄스트링', 250, 112, 248), RIGHT('이상근', 100, 200, 128)], caption: '뒷모습 · 단순화한 도식 (점선: 걷어낸 대둔근 자리)' });
// 12 허리>허벅지: 앞모습 + 뒷모습을 나란히
{
  const a = frontLowerBody('m1', ['quads', 'rect'], ['psoas']);
  const hamB = backLowerBody('m2', ['ham'], ['ham'], null);
  const defs = [...a.defs, ...hamB.defs];
  const lbl = (t, x, y, from, to, dx) => `<path d="M${from[0] + dx} ${from[1]} L${to[0] + dx} ${to[1]}" stroke="#1f2933" stroke-width="1" fill="none"/><text x="${x + dx}" y="${y}" font-size="17" font-weight="700" fill="#1f2933" ${FONT}>${t}</text>`;
  const grad = (id) => `<linearGradient id="${id}skin" gradientUnits="userSpaceOnUse" x1="84" y1="0" x2="236" y2="0"><stop offset="0" stop-color="#c9bba9"/><stop offset=".5" stop-color="#e9dfd3"/><stop offset="1" stop-color="#c9bba9"/></linearGradient>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 350" role="img" aria-label="허벅지 앞쪽(앞모습: 장요근, 대퇴직근, 대퇴사두근)과 허벅지 뒤쪽(뒷모습: 햄스트링) 근육 위치">
<defs>${grad('m1')}${grad('m2')}
<linearGradient id="m1fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
${defs.join('\n')}
</defs>
<rect width="560" height="350" fill="#fff"/>
<g stroke-linejoin="round" stroke-linecap="round">${a.body}<g transform="translate(280 0)">${hamB.body}</g></g>
<rect y="296" width="560" height="54" fill="url(#m1fade)"/>
<g>${lbl('장요근', 4, 56, [50, 52], [132, 52], 0)}${lbl('대퇴직근', 4, 190, [66, 186], [118, 190], 0)}${lbl('대퇴사두근', 4, 280, [76, 276], [104, 250], 0)}${lbl('햄스트링', 4, 250, [66, 246], [112, 250], 280)}
<text x="4" y="344" font-size="10" fill="#616e7c" ${FONT}>앞모습</text><text x="284" y="344" font-size="10" fill="#616e7c" ${FONT}>뒷모습 · 단순화한 도식</text></g>
</svg>
`;
  fs.writeFileSync(new URL('hip-thigh.svg', OUT), svg);
}

// 13 허벅지>종아리, 종아리>허벅지
legBack({ name: 'leg-back.svg', p: 'n', aria: '뒷모습에서 허벅지 뒤쪽과 종아리 근육: 햄스트링과 비복근, 아킬레스건 위치',
  labels: [LEFT('햄스트링', 90, 98, 90), LEFT('비복근', 200, 96, 200), RIGHT('아킬레스건', 300, 202, 300)] });
// 14 종아리>발, 발>종아리
calfFoot({ name: 'calf-foot-side.svg', p: 'o', aria: '옆모습에서 종아리 근육과 발: 비복근, 아킬레스건, 족저근막(발바닥 근막) 위치',
  labels: [L('비복근', 196, 46, [192, 44], [140, 50]), L('아킬레스건', 196, 176, [192, 174], [124, 188]), L('족저근막', 196, 296, [192, 292], [176, 273])] });
console.log('done');
