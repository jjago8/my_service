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

/* ================= 허리·골반·허벅지 뒷모습 / 앞모습 ================= */
const OUTL = 'M112 0 C108 30 100 60 96 100 C94 130 98 160 100 200 C102 250 104 300 108 330 L156 330 C156 290 157 230 158 190 C158 176 160 172 160 172 C160 172 162 176 162 190 C163 230 164 290 164 330 L212 330 C216 300 218 250 220 200 C222 160 226 130 224 100 C220 60 212 30 208 0 Z';
const BL = {
  glMed: 'M148 70 C130 60 108 68 100 90 C98 96 100 100 104 98 C120 84 136 84 150 88 Z',
  glMax: 'M158 100 C146 84 124 78 106 92 C98 100 98 118 102 134 C108 156 124 172 158 170 Z',
  pir: 'M154 100 L156 110 L106 134 L102 126 Z',
  ham: 'M150 174 C132 176 112 178 104 192 C102 240 104 290 108 330 L154 330 C155 290 156 230 156 190 C156 180 154 176 150 174 Z',
  hamL: 'M150 174 C132 176 112 178 104 192 C102 240 104 290 108 330 L132 330 L132 176 Z',
  hamM: 'M132 176 L132 330 L154 330 C155 290 156 230 156 190 C156 180 154 176 150 174 Z',
  erec: 'M154 4 C151 30 150 70 151 100 L142 100 C140 70 140 30 142 4 Z',
  ql: 'M140 20 L122 28 L126 60 L140 56 Z',
  latLow: 'M158 0 L112 0 C112 14 114 28 120 40 C134 44 148 44 158 40 Z',
};
function backLowerBody(p, left, right, dashed) {
  const b = new B(p);
  const mk = (k) => {
    if (k === 'ham') return b.m(BL.hamL, C.hamL, fan(104, 190, 132, 176, 5, 108, 328, 132, 328)) + b.m(BL.hamM, C.hamM, fan(132, 176, 150, 176, 4, 132, 328, 152, 328));
    const col = { glMed: C.glMed, glMax: C.glMax, pir: C.pir, erec: C.erec, ql: C.ql, latLow: C.lat }[k];
    const fib = {
      glMed: fan(148, 72, 104, 96, 6, 150, 90, 100, 100),
      glMax: fan(158, 102, 158, 168, 8, 104, 100, 112, 160),
      pir: '', erec: fan(142, 6, 150, 6, 4, 142, 98, 151, 98), ql: fan(140, 22, 140, 56, 4, 124, 30, 126, 58), latLow: fan(158, 2, 114, 2, 6, 158, 38, 122, 38),
    }[k];
    return b.m(BL[k], col, fib);
  };
  const order = ['latLow', 'ql', 'erec', 'glMed', 'glMax', 'pir', 'ham'];
  const layer = (keys) => order.filter((k) => keys.includes(k)).map(mk).join('');
  let vert = '';
  for (let y = 4; y <= 100; y += 11) vert += `<ellipse cx="160" cy="${y}" rx="3.4" ry="2.6"/>`;
  const sk = `
<path d="${OUTL}" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/>
<path d="M100 168 C120 176 144 178 158 172 M220 168 C200 176 176 178 162 172 M160 110 L160 172" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>
<path d="M114 40 C126 36 142 40 156 56 M206 40 C194 36 178 40 164 56" fill="none" stroke="${LINE}" stroke-width="1.1"/>
<path d="M148 64 L172 64 L160 112 Z" fill="#f4efe8" stroke="${LINE}"/><circle cx="146" cy="62" r="2" fill="#bba" /><circle cx="174" cy="62" r="2" fill="#bba"/>
<g fill="#f4efe8" stroke="${LINE}" stroke-width=".8">${vert}</g>`;
  const body = sk + layer(left) + mirror((dashed ? `<path d="${BL[dashed]}" fill="none" stroke="#b5624f" stroke-width=".9" stroke-dasharray="3 2.5" stroke-opacity=".7"/>` : '') + layer(right));
  return { body, defs: b.defs };
}
function backLower({ name, p, aria, left = [], right = [], dashed = null, labels, caption, h = 330, fadeFrom = 290 }) {
  const { body, defs } = backLowerBody(p, left, right, dashed);
  save(name, wrap({ p, h, aria, defs, body, labels, caption, fadeFrom }));
}
const FL = {
  psoas: 'M140 4 C134 30 126 64 124 100 C122 124 118 146 112 160 L120 164 C128 150 136 120 142 96 C148 64 150 30 152 4 Z',
  rect: 'M122 78 C112 110 108 150 108 200 C108 250 110 290 112 330 L130 330 C130 290 130 250 130 200 C130 150 130 110 130 78 Z',
  quads: 'M122 78 C108 90 98 120 98 160 C100 220 102 280 108 330 L150 330 C152 280 154 220 156 180 C156 140 140 100 122 78 Z',
};
function frontLowerBody(p, left, right) {
  const b = new B(p);
  const col = { psoas: C.psoas, rect: C.rect, quads: C.hamL };
  const fib = { psoas: fan(140, 4, 152, 4, 5, 112, 160, 120, 164), rect: fan(122, 78, 130, 78, 4, 112, 328, 130, 328), quads: fan(122, 80, 124, 80, 6, 104, 328, 150, 328) };
  const order = ['quads', 'rect', 'psoas'];
  const layer = (keys) => order.filter((k) => keys.includes(k)).map((k) => b.m(FL[k], col[k], fib[k])).join('');
  const sk = `
<path d="${OUTL}" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/>
<path d="M112 60 C124 76 142 94 160 100 M208 60 C196 76 178 94 160 100 M160 100 L160 172" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".6"/>
<path d="M114 40 C128 38 140 50 150 70 M206 40 C192 38 180 50 170 70" fill="none" stroke="${LINE}" stroke-width="1.1"/>`;
  return { body: sk + layer(left) + mirror(layer(right)), defs: b.defs };
}
function frontLower({ name, p, aria, left = [], right = [], labels, caption }) {
  const { body, defs } = frontLowerBody(p, left, right);
  save(name, wrap({ p, h: 330, aria, defs, body, labels, caption: caption ?? '앞모습 · 단순화한 도식', fadeFrom: 290 }));
}

/* ================= 다리 뒷모습 ================= */
function legBack({ name, p, aria, labels, caption }) {
  const b = new B(p);
  const leg = 'M96 20 C92 60 92 110 100 148 C98 170 90 190 92 215 C96 250 106 280 108 305 C106 318 106 330 110 338 C118 344 130 344 134 338 C136 326 134 314 132 304 C134 280 142 250 144 215 C144 190 140 168 136 148 C142 110 148 60 148 22 C136 14 108 14 96 20 Z';
  const hamL = 'M104 24 C98 60 98 110 104 146 L124 146 L124 24 Z';
  const hamM = 'M124 24 L124 146 L134 146 C142 110 144 60 142 24 Z';
  const gasL = 'M104 152 C96 168 92 196 98 224 C102 240 112 252 118 256 L120 160 Z';
  const gasM = 'M136 152 C146 168 148 196 142 224 C138 240 126 252 120 256 L120 160 Z';
  const ach = 'M115 256 L125 256 L124 326 L116 326 Z';
  const lg = `<path d="${leg}" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/><path d="M100 148 C112 156 126 156 136 148" fill="none" stroke="#8b7d6e" stroke-width=".9" stroke-opacity=".7"/>` +
    b.m(hamL, C.hamL, fan(104, 28, 124, 28, 5, 106, 144, 124, 144)) + b.m(hamM, C.hamM, fan(124, 28, 142, 28, 5, 124, 144, 134, 144)) +
    b.m(gasL, C.gas, fan(104, 154, 120, 160, 5, 100, 222, 118, 252)) + b.m(gasM, C.gas, fan(120, 160, 136, 154, 5, 120, 252, 140, 222)) + b.m(ach, C.ach);
  const body = `${lg}${mirror(lg)}`;
  save(name, wrap({ p, h: 360, aria, defs: b.defs, body, labels, caption: caption ?? '뒷모습 · 단순화한 도식' }));
}

/* ================= 종아리·발 옆모습 ================= */
function calfFoot({ name, p, aria, labels, caption }) {
  const b = new B(p);
  const leg = 'M94 0 C84 30 82 70 92 105 C100 130 108 160 112 200 C108 214 102 236 104 262 C108 274 124 280 150 280 L232 278 C252 278 264 272 264 262 C264 252 250 246 234 241 L186 228 C166 222 152 214 148 200 C148 170 154 130 158 100 C164 60 164 30 160 0 Z';
  const gas = 'M98 6 C86 34 86 70 96 104 C104 130 110 150 112 168 L124 170 L134 140 C146 104 154 56 152 6 Z';
  const ach = 'M112 168 L124 170 L122 240 L108 244 Z';
  const fas = 'M108 266 L234 262 L236 270 L112 277 Z';
  const body = `<path d="${leg}" fill="url(#${p}skin)" stroke="${LINE}" stroke-width="1.2"/>
<ellipse cx="112" cy="254" rx="11" ry="13" fill="#f4efe8" stroke="${LINE}" stroke-opacity=".7"/>` +
    b.m(gas, C.gas, fan(102, 6, 150, 6, 7, 110, 148, 130, 148)) + b.m(ach, C.ach) + b.m(fas, C.fascia, fan(110, 268, 232, 264, 8, 112, 276, 234, 270));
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
backLower({ name: 'glute-back.svg', p: 'k', aria: '뒷모습에서 허리와 엉덩이: 대둔근, 중둔근, 이상근 위치', left: ['glMax'], right: ['glMed', 'pir'], h: 236, fadeFrom: 190,
  labels: [LEFT('대둔근', 150, 118, 130), RIGHT('중둔근', 70, 200, 82), RIGHT('이상근', 130, 206, 120)] });
// 11 엉덩이>허벅지, 허벅지>엉덩이
backLower({ name: 'glute-hamstring-back.svg', p: 'l', aria: '뒷모습에서 엉덩이와 허벅지 뒤쪽: 대둔근과 햄스트링 위치', left: ['glMax', 'ham'], right: ['pir', 'ham'],
  labels: [LEFT('대둔근', 120, 118, 130), LEFT('햄스트링', 250, 112, 248), RIGHT('이상근', 100, 206, 120)] });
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
