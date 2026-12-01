import { useParams } from 'react-router-dom'
import { Info } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import { KVRow } from '../../components/ui/Misc'
import { UrgencyText } from '../../components/ui/Badges'
import { ErrorState, InlineAlert, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { requestService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'

/** FR-09 — Figma "Donor_09 — Request Details" */
export default function RequestDetailsPage() {
  const { requestId } = useParams()
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const { data: r, loading, error, reload } = useAsync(() => requestService.getRequest(requestId), [requestId])

  if (loading) return <PageLoader />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const c = r.center
  const isActive = r.status === 'ACTIVE'
  const matches = r.requiredBloodType === user.bloodType

  return (
    <div className="flex min-h-[calc(100vh-2rem)] flex-col">
      <MobileHeader title={t('donor.requestDetails.title')} />
      <div className="card mt-2 overflow-hidden">
        <div className="bg-gray-100 py-3.5 text-center font-mono text-2xl font-bold tracking-wide text-ink" dir="ltr">
          #{r.requestId}
        </div>
        <div className="divide-y divide-gray-100 px-5 [&>div]:py-3.5 [&>div>span]:text-base">
          <KVRow label={t('fields.bloodBank')} valueClass="!font-medium">
            {loc(c, 'bankName', lang)}
          </KVRow>
          <KVRow label={t('fields.bloodTypeShort')}>
            <span dir="ltr" className="font-extrabold">{r.requiredBloodType}</span>
          </KVRow>
          <KVRow label={t('fields.quantity')}>{t('common.unitsCount', { n: r.quantity })}</KVRow>
          <KVRow label={t('fields.urgencyShort')}>
            <UrgencyText level={r.urgencyLevel} />
          </KVRow>
          <KVRow label={t('fields.center')} valueClass="!font-medium">
            {loc(c, 'name', lang)}
          </KVRow>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {!isActive && <InlineAlert icon={Info}>{t('donor.requestDetails.closedNotice')}</InlineAlert>}
        {isActive && !matches && (
          <InlineAlert tone="info" icon={Info}>
            {t('donor.requestDetails.notMatching', { bloodType: user.bloodType })}
          </InlineAlert>
        )}
      </div>

      <div className="mt-auto px-6 pb-6 pt-10">
        <Button
          size="lg"
          block
          to={`/donor/book?center=${c.centerId}&request=${r.requestId}`}
          className={!isActive ? 'pointer-events-none opacity-50' : ''}
          aria-disabled={!isActive}
        >
          {t('donor.requestDetails.bookAppointment')}
        </Button>
      </div>
    </div>
  )
}
