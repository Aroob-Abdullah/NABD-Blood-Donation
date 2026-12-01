import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleCheck, CircleX } from 'lucide-react'
import Button from '../../components/ui/Button'
import RequestForm from '../../components/staff/RequestForm'
import { ErrorState, InlineAlert, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { centerService, requestService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { validateDonationRequest } from '../../utils/validators'
import { requestNo } from '../../utils/format'
import { toAppError } from '../../utils/errors'

/**
 * Staff 3 – Create blood request (Figma "Staff_05/06/07"; UC-11: FR-20, FR-25, FR-26).
 * Saving the request finds donors with the same blood type in the center's region and notifies them.
 */
export default function CreateRequestPage() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { data: centers, loading, error } = useAsync(() => centerService.listMyBankCenters(), [])
  const [form, setForm] = useState({ requiredBloodType: '', quantity: '', urgencyLevel: '', centerId: '' })
  const [errors, setErrors] = useState({})
  const [missing, setMissing] = useState(null)
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const onChange = (next, field) => {
    setForm(next)
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const fieldErrors = validateDonationRequest(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) {
      setMissing(Object.keys(fieldErrors))
      return
    }
    setSubmitting(true)
    try {
      setResult(await requestService.createRequest(form))
    } catch (err) {
      const appErr = toAppError(err)
      if (appErr.details?.fields) setErrors(appErr.details.fields)
      setSubmitError(t(`errors.${appErr.code}`))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <PageLoader />
  if (error) return <ErrorState error={error} />

  // Figma "Staff_06 / Staff_07": the message replaces the form as a card on the page (no overlay)
  if (result || missing) {
    return (
      <div className="flex min-h-[calc(100vh-9rem)] items-center justify-center py-4">
        <div role="alertdialog" aria-labelledby="create-msg-title" className="page-enter w-full max-w-[30rem] rounded-3xl bg-white px-10 py-10 text-center shadow-[0_14px_36px_-12px_rgba(16,24,40,0.25)]">
          {result ? (
            <>
              <CircleCheck className="mx-auto size-24 text-[#4a9a58]" strokeWidth={1.6} aria-hidden />
              <h1 id="create-msg-title" className="mt-5 text-[30px] font-extrabold leading-tight text-[#3d8b4c]">
                {t('staff.create.successTitle')}
              </h1>
              <p className="mt-4 text-[22px] font-extrabold text-ink">{t('staff.create.successBody')}</p>
              <p dir="ltr" className="text-2xl font-extrabold text-ink">
                {requestNo(result.request.requestId)}
              </p>
              <Button size="lg" className="mx-auto mt-8 w-60 !text-lg" onClick={() => navigate(`/staff/requests/${result.request.requestId}`)}>
                {t('staff.create.viewRequest')}
              </Button>
            </>
          ) : (
            <>
              <CircleX className="mx-auto size-24 text-brand-600" strokeWidth={1.6} aria-hidden />
              <h1 id="create-msg-title" className="mt-5 text-[34px] font-extrabold leading-tight text-brand-600">
                {t('staff.create.missingTitle')}
              </h1>
              <p className="mt-4 text-start text-xl font-extrabold text-ink">{t('staff.create.missingBody')}</p>
              <ul className="mt-3 space-y-2.5 text-start">
                {missing.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-lg font-bold text-ink">
                    <span className="size-3 shrink-0 rounded-full bg-brand-600" aria-hidden />
                    {t(`staff.create.missingItem.${f}`)}
                  </li>
                ))}
              </ul>
              <Button size="lg" className="mx-auto mt-8 w-4/5 !text-lg" onClick={() => setMissing(null)} autoFocus>
                {t('staff.create.ok')}
              </Button>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-9rem)] items-center justify-center py-4">
      <form onSubmit={submit} noValidate className="card w-full max-w-xl rounded-3xl px-7 py-9 shadow-lg sm:px-10">
        <h1 className="mb-6 text-center text-[36px] font-extrabold leading-tight text-brand-600">{t('staff.create.title')}</h1>
        {submitError && (
          <div className="mb-4">
            <InlineAlert>{submitError}</InlineAlert>
          </div>
        )}
        <RequestForm value={form} onChange={onChange} errors={errors} centers={centers} showMatchPreview />
        <div className="mt-7 grid grid-cols-2 gap-3">
          <Button type="submit" size="lg" loading={submitting}>
            {submitting ? t('staff.create.submitting') : t('staff.create.submit')}
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate('/staff/requests')}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </div>
  )
}
