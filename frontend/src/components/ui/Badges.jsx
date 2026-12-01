import { CheckCircle2, XCircle } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'

const base = 'inline-flex items-center justify-center gap-1 rounded-lg px-3 py-1 text-xs font-bold whitespace-nowrap'
const large = 'min-w-16 rounded-xl px-4 py-1.5 text-sm font-extrabold'

// Figma: عاجل pink, متوسط yellow, عادي blue
const URGENCY_CLS = {
  URGENT: 'bg-red-100 text-red-700',
  MEDIUM: 'bg-amber-100 text-amber-800',
  NORMAL: 'bg-blue-100 text-blue-800',
}

/** FR-08: urgency indicator */
export function UrgencyBadge({ level, size }) {
  const { t } = useI18n()
  return <span className={`${base} ${size === 'lg' ? large : ''} ${URGENCY_CLS[level] ?? 'bg-gray-100'}`}>{t(`urgency.${level}`)}</span>
}

/** Urgency as coloured text (donor request cards: "الاستعجال: عاجل") */
export function UrgencyText({ level }) {
  const { t } = useI18n()
  const cls = level === 'URGENT' ? 'text-brand-600' : level === 'MEDIUM' ? 'text-amber-700' : 'text-blue-700'
  return <span className={`font-extrabold ${cls}`}>{t(`urgency.${level}`)}</span>
}

export function RequestStatusBadge({ status, size }) {
  const { t } = useI18n()
  const cls = status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'
  return <span className={`${base} ${size === 'lg' ? large : ''} ${cls}`}>{t(`requestStatus.${status}`)}</span>
}

const APPT_CLS = {
  SCHEDULED: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-emerald-600 text-white',
  CANCELLED: 'bg-gray-200 text-gray-700',
  DEFERRED: 'bg-amber-100 text-amber-800',
  NO_SHOW: 'bg-red-100 text-red-700',
}

export function AppointmentStatusBadge({ status }) {
  const { t } = useI18n()
  return <span className={`${base} ${APPT_CLS[status] ?? 'bg-gray-100'}`}>{t(`appointmentStatus.${status}`)}</span>
}

/** Figma Staff_13: green "تم التسليم" with check, red "فشل" with x */
export function DeliveryBadge({ status }) {
  const { t } = useI18n()
  const ok = status === 'DELIVERED'
  const Icon = ok ? CheckCircle2 : XCircle
  return (
    <span className={`${base} rounded-full border ${ok ? 'border-green-300 bg-green-50 text-green-700' : 'border-red-300 bg-red-50 text-red-700'}`}>
      <Icon className="size-3.5" aria-hidden />
      {t(`deliveryStatus.${status}`)}
    </span>
  )
}

export function BloodTypeBadge({ type, size = 'md' }) {
  const sizes = { sm: 'h-6 px-2.5 text-xs', md: 'h-7 px-3 text-sm', lg: 'h-8 px-4 text-base' }
  return (
    <span dir="ltr" className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-brand-600 font-extrabold text-white ${sizes[size]}`}>
      {type}
    </span>
  )
}
