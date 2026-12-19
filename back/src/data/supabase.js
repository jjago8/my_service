import { createClient } from '@supabase/supabase-js';

const STRETCH_COLS =
  'id, body_part_id, name, description, steps, duration_label, cautions, image_url, image_alt, image_credit, sort_order';

/**
 * Supabase(Postgres) 구현. 서비스 롤 키로 접근한다(RLS 우회) — 키는 백엔드 환경변수에만 있다.
 * 쿼리는 supabase-js(PostgREST) 파라미터 방식만 쓴다. 오류는 내부 정보를 담지 않는 일반 Error로 바꾼다.
 * @param {{ supabaseUrl?: string, supabaseServiceRoleKey?: string }} config
 * @returns {import('./types.js').DataLayer}
 */
export function createSupabaseData(config) {
  if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
    throw new Error('DB_MODE=supabase에는 SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY가 필요합니다.');
  }
  const sb = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const check = ({ data, error }) => {
    if (error) throw new Error(`데이터 조회 실패 (code=${error.code ?? 'unknown'})`);
    return data;
  };

  return {
    async listBodyParts() {
      return check(await sb.from('body_parts').select('id, name').order('sort_order').order('id'));
    },
    async listStretchesByBodyPart(bodyPartId) {
      const part = check(await sb.from('body_parts').select('id').eq('id', bodyPartId).maybeSingle());
      if (!part) return null;
      return check(
        await sb.from('stretches')
          .select('id, name, image_url, image_alt, duration_label')
          .eq('body_part_id', bodyPartId).order('sort_order').order('id'),
      );
    },
    async getStretch(id) {
      return check(await sb.from('stretches').select(STRETCH_COLS).eq('id', id).maybeSingle());
    },
    async listRelatedBodyParts(bodyPartId) {
      const part = check(await sb.from('body_parts').select('id').eq('id', bodyPartId).maybeSingle());
      if (!part) return null;
      const rels = check(
        await sb.from('body_part_relations')
          .select('related_body_part_id, reason, image_url, image_alt, sort_order')
          .eq('body_part_id', bodyPartId).order('sort_order').order('related_body_part_id'),
      );
      if (rels.length === 0) return [];
      const parts = check(
        await sb.from('body_parts').select('id, name').in('id', rels.map((r) => r.related_body_part_id)),
      );
      const nameById = new Map(parts.map((p) => [p.id, p.name]));
      return rels.map((r) => ({ id: r.related_body_part_id, name: nameById.get(r.related_body_part_id), reason: r.reason, image_url: r.image_url, image_alt: r.image_alt }));
    },
    async close() {},
  };
}
