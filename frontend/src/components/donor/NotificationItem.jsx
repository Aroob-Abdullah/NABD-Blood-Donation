import { useI18n } from '../../i18n/I18nProvider'
import { formatDate, formatTime, timeAgo } from '../../utils/format'

// Figma "Donor_13 — Notifications": green = matching / confirmation, pink = cancellation, yellow = reminder
const STYLE = {
  MATCHING: 'border-green-200 bg-green-50',
  CONFIRMATION: 'border-green-200 bg-green-50',
  CANCELLATION: 'border-brand-200 bg-brand-100',
  REMINDER: 'border-amber-200 bg-amber-50',
}

/** Builds the localized text of a notification from its type + data. */
// eslint-disable-next-line react-refresh/only-export-components
export function notificationText(n, t, lang) {
  const d = n.data ?? {}
  const center = (lang === 'en' ? d.centerEn : d.centerAr) || d.centerAr || ''
  if (!center && n.message) return n.message
  return t(`notificationMessage.${n.type}`, {
    bloodType: d.bloodType ?? '',
    center,
    date: d.date ? formatDate(d.date, lang, { withYear: false }) : '',
    time: d.time ? formatTime(d.time, lang) : '',
  })
}

/** Color-coded notification card */
export default function NotificationItem({ notification }) {
  const { t, lang } = useI18n()
  const d = notification.data ?? {}
  return (
    <article className={`rounded-2xl border px-4 py-3.5 ${STYLE[notification.type] ?? STYLE.MATCHING}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-2 text-[17px] font-extrabold text-ink">
          {!notification.isRead && <span className="size-2 rounded-full bg-brand-600" aria-label={t('donor.notifications.new')} />}
          {t(`notificationType.${notification.type}`)}
        </p>
        <span className="shrink-0 pt-1 text-xs font-semibold text-ink/50">{timeAgo(notification.sentAt, lang)}</span>
      </div>
      <p className="mt-1 text-[15px] font-bold leading-relaxed text-ink">{notificationText(notification, t, lang)}</p>
      {d.date && notification.type !== 'MATCHING' && (
        <p className="mt-1 text-[15px] font-extrabold text-ink">
          {formatDate(d.date, lang, { withYear: false })}
          {d.time ? ` - ${formatTime(d.time, lang)}` : ''}
        </p>
      )}
    </article>
  )
}
