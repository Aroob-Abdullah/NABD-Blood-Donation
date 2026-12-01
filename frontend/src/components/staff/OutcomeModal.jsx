import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import Button from '../ui/Button'
import { KVRow } from '../ui/Misc'
import { InlineAlert } from '../ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { appointmentService } from '../../services'
import { APPOINTMENT_STATUS } from '../../utils/constants'
import { formatDate, formatTime } from '../../utils/format'
import { toAppError } from '../../utils/errors'

// Figma "Staff_12": three tinted choices — completed (green), deferred (yellow), not done (pink)
const OPTIONS = [
  { status: APPOINTMENT_STATUS.COMPLETED, box: 'border-green-300 bg-green-50 text-green-800', on: 'border-green-500 ring-2 ring-green-200', dot: 'border-green-600 bg-green-600' },
  { status: APPOINTMENT_STATUS.DEFERRED, box: 'border-amber-300 bg-amber-50 text-amber-800', on: 'border-amber-500 ring-2 ring-amber-200', dot: 'border-amber-500 bg-amber-500' },
  { status: APPOINTMENT_STATUS.NO_SHOW, box: 'border-brand-200 bg-brand-50 text-brand-700', on: 'border-brand-500 ring-2 ring-brand-100', dot: 'border-brand-600 bg-brand-600' },
]

/**
 * Staff – Update appointment status (UC-15, FR-24) — Figma "Staff_12 — Update Appointment Status".
 * Shown on the page in place of the appointments table. Acceptance testing found this step unclear,
 * so the chosen option's effect on the donor history is explained under the choices.
 */
export default function OutcomeModal({ appointment, onClose, onSaved }) {
  const { t, lang } = useI18n()
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setStatus('')
    setError('')
  }, [appointment])

  const save = async () => {
    if (!status) return
    setSaving(true)
    setError('')
    try {
      const updated = await appointmentService.updateAppointmentStatus(appointment.appointmentId, status)
      onSaved?.(updated)
    } catch (err) {
      setError(t(`errors.${toAppError(err).code}`))
    } finally {
      setSaving(false)
    }
  }

  const a = appointment
  if (!a) return null
  return (
    <div className="mx-auto max-w-xl pb-6">
      <h1 className="mb-7 mt-6 text-center text-[34px] font-extrabold leading-tight text-brand-600">{t('staff.appointments.updateTitle')}</h1>
      <div className="rounded-3xl bg-white px-7 py-6 shadow-[0_8px_28px_-12px_rgba(16,24,40,0.2)]">
        <div className="divide-y divide-gray-100 [&>div]:py-3.5 [&>div>span]:text-[17px]">
          <KVRow label={t('fields.donorName')} valueClass="!font-semibold">{a.donor.fullName}</KVRow>
          <KVRow label={t('fields.date')} valueClass="!font-semibold">{formatDate(a.slot.date, lang, { weekday: true })}</KVRow>
          <KVRow label={t('fields.time')} valueClass="!font-semibold">{formatTime(a.slot.startTime, lang)}</KVRow>
          <KVRow label={t('fields.bloodType')}>
            <span dir="ltr" className="rounded-lg bg-brand-100 px-3 py-0.5 text-[15px] font-extrabold text-brand-700">
              {a.donor.bloodType}
            </span>
          </KVRow>
        </div>

        <fieldset className="mt-5">
          <legend className="mb-3 text-lg font-extrabold text-ink">{t('staff.appointments.statusLabel')}:</legend>
          <div className="grid grid-cols-3 gap-3">
            {OPTIONS.map(({ status: s, box, on, dot }) => {
              const active = status === s
              return (
                <label key={s} className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] px-2 py-4 text-center transition ${box} ${active ? on : ''}`}>
                  <input type="radio" name="outcome" value={s} checked={active} onChange={() => setStatus(s)} className="peer sr-only" />
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 peer-focus-visible:ring-4 ${active ? dot : 'border-current bg-white opacity-70'}`}
                    aria-hidden
                  >
                    {active && <Check className="size-3.5 text-white" strokeWidth={3.5} />}
                  </span>
                  <span className="text-base font-extrabold leading-tight">
                    {t(`staff.appointments.option.${s}`)}
                    {s === APPOINTMENT_STATUS.COMPLETED && <span className="ms-1 text-xs font-bold opacity-80">{t('staff.appointments.donated')}</span>}
                  </span>
                </label>
              )
            })}
          </div>
          {status && <p className="mt-3 text-center text-xs font-semibold text-ink/55">{t(`staff.appointments.outcome.${status}`)}</p>}
        </fieldset>

        {error && (
          <div className="mt-4">
            <InlineAlert>{error}</InlineAlert>
          </div>
        )}

        <Button size="lg" block className="mt-6 !text-lg" onClick={save} loading={saving} disabled={!status}>
          {t('staff.appointments.saveUpdate')}
        </Button>
        <button onClick={onClose} disabled={saving} className="mt-3 w-full text-center text-sm font-bold text-ink/50 hover:text-brand-600">
          {t('common.cancel')}
        </button>
      </div>
    </div>
  )
}
