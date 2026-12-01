import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Info } from 'lucide-react'
import Button from '../../components/ui/Button'
import RequestForm from '../../components/staff/RequestForm'
import { ErrorState, InlineAlert, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { centerService, requestService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { validateDonationRequest } from '../../utils/validators'
import { requestNo } from '../../utils/format'
import { toAppError } from '../../utils/errors'

/** Staff 4 – Edit request form (UC-13, FR-21). Closed requests cannot be edited. */
export default function EditRequestPage() {
  const { requestId } = useParams()
  const { t } = useI18n()
  const toast = useToast()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useAsync(async () => {
    const [request, centers] = await Promise.all([requestService.getRequest(requestId), centerService.listMyBankCenters()])
    return { request, centers }
  }, [requestId])
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!data) return
    const r = data.request
    setForm({ requiredBloodType: r.requiredBloodType, quantity: String(r.quantity), urgencyLevel: r.urgencyLevel, centerId: String(r.center.centerId) })
  }, [data])

  const submit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const fieldErrors = validateDonationRequest(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) return
    setSaving(true)
    try {
      await requestService.updateRequest(requestId, form)
      toast.success(t('staff.edit.saved'))
      navigate(`/staff/requests/${requestId}`)
    } catch (err) {
      setSubmitError(t(`errors.${toAppError(err).code}`))
    } finally {
      setSaving(false)
    }
  }

  if (loading || (!form && !error)) return <PageLoader />
  if (error) return <ErrorState error={error} onRetry={reload} />
  const closed = data.request.status === 'CLOSED'

  return (
    <div className="flex min-h-[calc(100vh-9rem)] flex-col items-center justify-center py-4">
      {closed ? (
        <div className="w-full max-w-md">
          <InlineAlert tone="info" icon={Info}>
            {t('staff.details.closedInfo')}
          </InlineAlert>
        </div>
      ) : (
        // Figma "Staff_10 — Edit Request"
        <form onSubmit={submit} noValidate className="card w-full max-w-xl rounded-3xl px-7 py-9 shadow-lg sm:px-10">
          <h1 className="text-center text-[36px] font-extrabold leading-tight text-brand-600">{t('staff.edit.title')}</h1>
          <p className="mb-6 mt-1 text-center text-xs font-semibold text-ink/50">
            {t('staff.edit.subtitle')} <bdi className="font-bold text-ink/70">{requestNo(requestId)}</bdi>
          </p>
          {submitError && (
            <div className="mb-4">
              <InlineAlert>{submitError}</InlineAlert>
            </div>
          )}
          <RequestForm
            value={form}
            onChange={(next, field) => {
              setForm(next)
              setErrors((er) => ({ ...er, [field]: undefined }))
            }}
            errors={errors}
            centers={data.centers}
          />
          <div className="mt-7 grid grid-cols-2 gap-3">
            <Button type="submit" size="lg" loading={saving}>
              {t('staff.edit.save')}
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate(`/staff/requests/${requestId}`)}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
