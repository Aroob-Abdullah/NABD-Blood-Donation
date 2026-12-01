import { SquarePlus, UserRound, Briefcase, Flag, ShieldCheck } from 'lucide-react'
import Button from '../ui/Button'
import { KVRow } from '../ui/Misc'
import { UrgencyText } from '../ui/Badges'
import { useI18n } from '../../i18n/I18nProvider'
import { loc } from '../../utils/localize'

/** Request card (Figma "Donor_08 — Blood Requests"): blood bank, blood type, quantity, urgency, center */
export default function RequestCard({ request }) {
  const { t, lang } = useI18n()
  const c = request.center
  return (
    <article className="card px-4 pb-4 pt-3.5">
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        <SquarePlus className="size-5 text-brand-600" aria-hidden />
        <h3 className="text-lg font-extrabold text-brand-700">{loc(c, 'bankName', lang)}</h3>
      </div>
      <div className="pt-1">
        <KVRow icon={UserRound} label={t('fields.bloodTypeShort')}>
          <span dir="ltr" className="font-extrabold">{request.requiredBloodType}</span>
        </KVRow>
        <KVRow icon={Briefcase} label={t('fields.quantity')}>
          {t('common.unitsCount', { n: request.quantity })}
        </KVRow>
        <KVRow icon={Flag} label={t('fields.urgencyShort')}>
          <UrgencyText level={request.urgencyLevel} />
        </KVRow>
        <KVRow icon={ShieldCheck} label={t('fields.center')}>
          {loc(c, 'name', lang)}
        </KVRow>
      </div>
      <Button to={`/donor/requests/${request.requestId}`} variant="outline" block className="mt-3">
        {t('common.viewDetails')}
      </Button>
    </article>
  )
}
