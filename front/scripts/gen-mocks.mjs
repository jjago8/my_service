// db/seed.json(읽기 전용) -> src/mocks/data.js 생성. 사용: node scripts/gen-mocks.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const seed = JSON.parse(readFileSync(new URL('../../db/seed.json', import.meta.url), 'utf8'));
const bodyParts = [];
const stretches = [];
let sid = 0;
seed.body_parts.forEach((bp, i) => {
  const id = i + 1;
  bodyParts.push({ id, name: bp.name, sort_order: bp.sort_order });
  bp.stretches.forEach((s, j) => {
    stretches.push({ id: ++sid, body_part_id: id, ...s, sort_order: j + 1 });
  });
});
const out = `// 자동 생성 파일 (scripts/gen-mocks.mjs, 원본 db/seed.json). 직접 수정하지 않는다.\nexport const bodyParts = ${JSON.stringify(bodyParts, null, 2)};\nexport const stretches = ${JSON.stringify(stretches, null, 2)};\n`;
writeFileSync(new URL('../src/mocks/data.js', import.meta.url), out);
console.log(`부위 ${bodyParts.length}, 스트레칭 ${stretches.length}`);
