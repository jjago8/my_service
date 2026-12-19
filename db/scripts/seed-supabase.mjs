// Supabase 시드: db/seed.json을 PostgREST(서비스 롤)로 upsert. 멱등(재실행해도 중복 없음).
// 사용: node --env-file=back/.env db/scripts/seed-supabase.mjs
// 필요 환경변수: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (비밀값은 출력하지 않는다)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dbDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function rest(base, key, table, query, rows) {
  const res = await fetch(`${base}/rest/v1/${table}?${query}`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`${table} upsert 실패: HTTP ${res.status}`);
  return res.json();
}

export async function seedSupabase({
  url = process.env.SUPABASE_URL,
  key = process.env.SUPABASE_SERVICE_ROLE_KEY,
  seedPath = path.join(dbDir, 'seed.json'),
} = {}) {
  if (!url || !key) throw new Error('SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY 환경변수가 필요합니다.');
  const base = url.replace(/\/+$/, '');
  const seed = JSON.parse(readFileSync(seedPath, 'utf8'));
  let parts = 0, stretches = 0, relations = 0;
  const idByName = new Map();
  // 부위를 순서대로 하나씩 넣어 처음 적재 시 id가 sqlite와 같은 순서가 되게 한다.
  for (const part of seed.body_parts) {
    const [row] = await rest(base, key, 'body_parts', 'on_conflict=name',
      [{ name: part.name, sort_order: part.sort_order }]);
    parts++;
    idByName.set(part.name, row.id);
    const rows = part.stretches.map((s, i) => ({
      body_part_id: row.id, name: s.name, description: s.description, steps: s.steps,
      duration_label: s.duration_label, cautions: s.cautions, image_url: s.image_url,
      image_alt: s.image_alt, image_credit: s.image_credit, sort_order: i + 1,
    }));
    for (const r of rows) {
      await rest(base, key, 'stretches', 'on_conflict=body_part_id,name', [r]);
      stretches++;
    }
  }
  // 연관 부위: 모든 부위 id가 정해진 뒤에 upsert (멱등)
  for (const part of seed.body_parts) {
    for (const [i, r] of (part.related ?? []).entries()) {
      const rid = idByName.get(r.name);
      if (!rid) throw new Error(`연관 부위를 찾을 수 없음: ${part.name} -> ${r.name}`);
      await rest(base, key, 'body_part_relations', 'on_conflict=body_part_id,related_body_part_id',
        [{ body_part_id: idByName.get(part.name), related_body_part_id: rid, reason: r.reason, image_url: r.image_url ?? null, image_alt: r.image_alt ?? null, sort_order: i + 1 }]);
      relations++;
    }
  }
  return { parts, stretches, relations };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await seedSupabase();
  console.log(`시드 적재 완료: 부위 ${r.parts}, 스트레칭 ${r.stretches}, 연관 ${r.relations}`);
}
