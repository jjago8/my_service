/**
 * 데이터 계층 인터페이스 (JSDoc). 구현(sqlite, supabase)은 모두 이 형태를 반환해야 한다.
 *
 * @typedef {{ id: number, name: string }} BodyPart
 *
 * @typedef {{ id: number, name: string, reason: string,
 *             image_url: string|null, image_alt: string|null }} RelatedBodyPart
 *
 * @typedef {{ id: number, name: string, image_url: string|null,
 *             image_alt: string|null, duration_label: string }} StretchSummary
 *
 * @typedef {{ id: number, body_part_id: number, name: string, description: string,
 *             steps: string[], duration_label: string, cautions: string|null,
 *             image_url: string|null, image_alt: string|null, image_credit: string|null,
 *             sort_order: number }} Stretch
 *
 * @typedef {object} DataLayer
 * @property {() => Promise<BodyPart[]>} listBodyParts  sort_order 순
 * @property {(bodyPartId: number) => Promise<StretchSummary[]|null>} listStretchesByBodyPart
 *           부위가 없으면 null, 있으면 sort_order 순 배열(비어 있을 수 있음)
 * @property {(id: number) => Promise<Stretch|null>} getStretch  없으면 null
 * @property {(bodyPartId: number) => Promise<RelatedBodyPart[]|null>} listRelatedBodyParts
 *           부위가 없으면 null, 있으면 sort_order 순 배열(비어 있을 수 있음)
 * @property {() => Promise<void>} close
 */
export {};
