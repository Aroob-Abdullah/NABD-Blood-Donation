import { Clock, Phone, Navigation, CalendarPlus, Hospital } from 'lucide-react'
import Button from '../ui/Button'
import { useI18n } from '../../i18n/I18nProvider'
import { loc } from '../../utils/localize'

export const directionsUrl = (c) => `https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}`

/** Center card (Figma "Donor_10 — Donation Centers"): name, address, working hours, phone + photo (FR-11) */
export default function CenterCard({ center, actions = true }) {
  const { t, lang } = useI18n()
  return (
    <article className="card overflow-hidden p-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-extrabold leading-snug text-ink">{loc(center, 'name', lang)}</h3>
          <p className="mt-0.5 text-sm font-semibold text-ink/70">
            {loc(center, 'city', lang)} - {loc(center, 'address', lang)}
          </p>
        </div>
        <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 text-slate-600">
          <Hospital className="size-7" aria-hidden />
        </div>
      </div>
      <div className="mt-3 space-y-2 border-t border-gray-100 pt-3 text-sm font-bold text-ink">
        <p className="flex items-center gap-2">
          <Clock className="size-[18px] shrink-0" aria-hidden />
          {t('fields.workingHours')}: <span dir="ltr">{center.workingHours}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone className="size-[18px] shrink-0" aria-hidden />
          <a href={`tel:${center.contactInfo.replace(/\s/g, '')}`} dir="ltr" className="hover:text-brand-600">
            {center.contactInfo}
          </a>
        </p>
      </div>
      {actions && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button size="sm" icon={CalendarPlus} to={`/donor/book?center=${center.centerId}`}>
            {t('donor.centers.bookHere')}
          </Button>
          <Button variant="white" size="sm" icon={Navigation} onClick={() => window.open(directionsUrl(center), '_blank', 'noopener')}>
            {t('donor.centers.directions')}
          </Button>
        </div>
      )}
    </article>
  )
}
