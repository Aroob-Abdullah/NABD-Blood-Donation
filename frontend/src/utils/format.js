/**
 * Date / time helpers.
 * Arabic uses the Gregorian calendar with Latin digits (ar-SA would default to Hijri),
 * matching the Figma design: "12 نوفمبر - 10:00 ص".
 */
const LOCALES = { ar: 'ar-u-ca-gregory-nu-latn', en: 'en-GB' }
const locale = (lang) => LOCALES[lang] ?? LOCALES.ar

const pad = (n) => String(n).padStart(2, '0')

/** Local date as YYYY-MM-DD (not UTC). */
export function toISODate(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(y, m - 1, d + days)
  return toISODate(dt)
}

/** Parse "YYYY-MM-DD" as a local date (avoids the UTC shift of new Date('2026-11-30')). */
export function parseISODate(isoDate) {
  const [y, m, d] = String(isoDate).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Combine a slot date + "HH:MM" into a local Date. */
export function slotDateTime(isoDate, time) {
  const [h, min] = String(time).split(':').map(Number)
  const dt = parseISODate(isoDate)
  dt.setHours(h, min, 0, 0)
  return dt
}

/** "10:00:00" -> "10:00" */
export function shortTime(time) {
  return String(time ?? '').slice(0, 5)
}

export function formatDate(isoDate, lang = 'ar', opts = {}) {
  if (!isoDate) return ''
  const d = String(isoDate).length <= 10 ? parseISODate(isoDate) : new Date(isoDate)
  return new Intl.DateTimeFormat(locale(lang), {
    day: 'numeric',
    month: 'long',
    year: opts.withYear === false ? undefined : 'numeric',
    weekday: opts.weekday ? 'long' : undefined,
  }).format(d)
}

export function formatShortDate(isoDate, lang = 'ar') {
  if (!isoDate) return ''
  const d = String(isoDate).length <= 10 ? parseISODate(isoDate) : new Date(isoDate)
  return new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short' }).format(d)
}

export function formatWeekday(isoDate, lang = 'ar') {
  return new Intl.DateTimeFormat(locale(lang), { weekday: 'short' }).format(parseISODate(isoDate))
}

/** "13:30" -> "1:30 م" / "1:30 PM" */
export function formatTime(time, lang = 'ar') {
  if (!time) return ''
  const [h, m] = shortTime(time).split(':').map(Number)
  const d = new Date(2000, 0, 1, h, m)
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : locale('ar'), {
    hour: 'numeric',
    minute: '2-digit',
  }).format(d)
}

export function formatTimeRange(start, end, lang = 'ar') {
  return `${formatTime(start, lang)} – ${formatTime(end, lang)}`
}

export function formatDateTime(iso, lang = 'ar') {
  if (!iso) return ''
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : locale('ar'), {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso))
}

/** "منذ 10 دقائق" / "10 minutes ago" */
export function timeAgo(iso, lang = 'ar') {
  if (!iso) return ''
  const diffSec = Math.round((new Date(iso).getTime() - Date.now()) / 1000)
  const rtf = new Intl.RelativeTimeFormat(lang === 'en' ? 'en' : 'ar', { numeric: 'auto' })
  const abs = Math.abs(diffSec)
  const fmt = (v, unit) => {
    const s = rtf.format(v, unit)
    return lang === 'en' ? s : s.replace(/^قبل /, 'منذ ')
  }
  if (abs < 60) return fmt(Math.round(diffSec), 'second')
  if (abs < 3600) return fmt(Math.round(diffSec / 60), 'minute')
  if (abs < 86400) return fmt(Math.round(diffSec / 3600), 'hour')
  if (abs < 86400 * 30) return fmt(Math.round(diffSec / 86400), 'day')
  return formatDate(iso, lang)
}

export function formatNumber(n, lang = 'ar') {
  return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ar-u-nu-latn').format(n ?? 0)
}

/** Request number shown in the UI: #1042 (kept left-to-right inside Arabic text) */
export function requestNo(id) {
  return `\u2066#${id}\u2069`
}

/** Keep a short left-to-right value (blood type, phone) readable inside Arabic text. */
export function ltr(value) {
  return `\u2066${value}\u2069`
}
