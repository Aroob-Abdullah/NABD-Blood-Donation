import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Pencil, Lock, Info } from 'lucide-react'
import Button from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/Modal'
import { KVRow } from '../../components/ui/Misc'
import { UrgencyText } from '../../components/ui/Badges'
import { ErrorState, InlineAlert, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { requestService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'
import { requestNo } from '../../utils/format'
import { toAppError } from '../../utils/errors'

/** Staff – Request details with Edit Request and Close Request (UC-13, FR-21) — Figma "Staff_09" */
export default function StaffRequestDetailsPage() {
  const { requestId } = useParams()
  const { t, lang } = useI18n()
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(async () => ({ request: await requestService.getRequest(requestId) }), [requestId])
  const [confirmClose, setConfirmClose] = useState(false)
  const [closing, setClosing] = useState(false)

  const close = async () => {
    setClosing(true)
    try {
      await requestService.closeRequest(requestId)
      toast.success(t('staff.details.closed'))
      setConfirmClose(false)
      reload({ silent: true })
    } catch (err) {
      toast.error(t(`errors.${toAppError(err).code}`))
    } finally {
      setClosing(false)
    }
  }

  if (loading) return <PageLoader />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const { request: r } = data
  const isActive = r.status === 'ACTIVE'

  return (
    <div className="mx-auto max-w-2xl pb-6">
      {/* Figma "Staff_09 — Blood Request Details" */}
      <h1 className="mb-8 mt-6 text-center text-[40px] font-extrabold leading-tight text-brand-600">{t('staff.details.title')}</h1>
      <div className="divide-y divide-gray-100 rounded-3xl bg-white px-9 py-4 shadow-[0_8px_28px_-12px_rgba(16,24,40,0.2)] [&>div]:py-4 [&>div>span]:text-xl">
        <KVRow label={t('fields.requestNumber')}>
          <span dir="ltr">{requestNo(r.requestId)}</span>
        </KVRow>
        <KVRow label={t('fields.bloodType')}>
          <span dir="ltr">{r.requiredBloodType}</span>
        </KVRow>
        <KVRow label={t('fields.quantity')}>{t('common.unitsCount', { n: r.quantity })}</KVRow>
        <KVRow label={t('fields.urgencyLevel')}>
          <UrgencyText level={r.urgencyLevel} />
        </KVRow>
        <KVRow label={t('fields.center')}>{loc(r.center, 'name', lang)}</KVRow>
        <KVRow label={t('fields.status')}>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[15px] font-extrabold ${
              isActive ? 'border-green-200 bg-green-50 text-green-700' : 'border-gray-200 bg-gray-100 text-gray-600'
            }`}
          >
            <span className={`size-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-400'}`} aria-hidden />
            {t(`requestStatus.${r.status}`)}
          </span>
        </KVRow>
      </div>

      {isActive ? (
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button size="lg" icon={Pencil} to={`/staff/requests/${r.requestId}/edit`} className="w-56 !text-lg">
            {t('staff.details.edit')}
          </Button>
          <Button size="lg" variant="outline" onClick={() => setConfirmClose(true)} className="w-56 !text-lg">
            {t('staff.details.close')}
          </Button>
        </div>
      ) : (
        <div className="mt-6">
          <InlineAlert tone="info" icon={Info}>
            {t('staff.details.closedInfo')}
          </InlineAlert>
        </div>
      )}

      <ConfirmDialog
        open={confirmClose}
        onClose={() => setConfirmClose(false)}
        onConfirm={close}
        loading={closing}
        icon={Lock}
        title={t('staff.details.closeTitle')}
        body={t('staff.details.closeBody')}
        confirmLabel={t('staff.details.close')}
      />
    </div>
  )
}
