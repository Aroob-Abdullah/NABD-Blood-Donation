/**
 * Pick the Arabic or English version of a bilingual field.
 *   loc(center, 'name', 'en') -> center.nameEn (falls back to center.nameAr)
 */
export function loc(obj, field, lang) {
  if (!obj) return ''
  const ar = obj[`${field}Ar`]
  const en = obj[`${field}En`]
  return (lang === 'en' ? en || ar : ar || en) ?? ''
}
