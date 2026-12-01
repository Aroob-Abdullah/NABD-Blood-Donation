import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CalendarDays, CalendarCheck, Clock, Hospital, Link2, CalendarX2 } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { SelectField } from '../../components/ui/Field'
import { InfoRow } from '../../components/ui/Misc'
import { EmptyState, ErrorState, InlineAlert, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { appointmentService, centerService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'
import { formatDate, formatTimeRange, requestNo, shortTime } from '../../utils/format'
import { ERROR_CODES, toAppError } from '../../utils/errors'

/**
 * Donor 5 — Book appointment (Figma "Donor_11 — Book Appointment"; UC-07: FR-13, FR-14)
 * center → date → time (selected = red, full = gray) → Confirm booking
 */
export default function BookAppointmentPage() {
  const { t, lang } = useI18n()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const centerId = params.get('center') ?? ''
  const requestId = params.get('request')

  const { data: centers, loading: loadingCenters, error: centersError } = useAsync(() => centerService.searchCenters(''), [])
  const slotsState = useAsync(() => (centerId ? appointmentService.listAvailableSlots(centerId) : Promise.resolve([])), [centerId])

  const [date, setDate] = useState('')
  const [slotId, setSlotId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [bookError, setBookError] = useState('')
  const [booked, setBooked] = useState(null)

  const slots = useMemo(() => slotsState.data ?? [], [slotsState.data])
  const dates = useMemo(() => {
    const map = new Map()
    for (const s of slots) {
      const entry = map.get(s.date) ?? { date: s.date, free: 0 }
      entry.free += s.remaining
      map.set(s.date, entry)
    }
    return [...map.values()]
  }, [slots])

  // pick the first date that still has room
  useEffect(() => {
    setSlotId(null)
    setBookError('')
    if (!dates.length) return setDate('')
    setDate((d) => (dates.some((x) => x.date === d) ? d : (dates.find((x) => x.free > 0) ?? dates[0]).date))
  }, [dates])

  const daySlots = slots.filter((s) => s.date === date)

  const chooseCenter = (e) => {
    const next = new URLSearchParams(params)
    if (e.target.value) next.set('center', e.target.value)
    else next.delete('center')
    next.delete('request')
    setParams(next, { replace: true })
  }

  const confirm = async () => {
    if (!slotId) return
    setSubmitting(true)
    setBookError('')
    try {
      setBooked(await appointmentService.bookAppointment({ slotId, requestId }))
    } catch (err) {
      const e = toAppError(err)
      setBookError(t(`errors.${e.code}`))
      if (e.code === ERROR_CODES.SLOT_FULL || e.code === ERROR_CODES.SLOT_IN_PAST) {
        toast.error(t(`errors.${e.code}`))
        setSlotId(null)
        slotsState.reload({ silent: true })
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingCenters) return <PageLoader />
  if (centersError) return <ErrorState error={centersError} />

  return (
    <div className="flex min-h-[calc(100vh-2rem)] flex-col">
      <MobileHeader title={t('donor.book.title')} />

      <div className="space-y-5">
        {requestId && (
          <InlineAlert tone="info" icon={Link2}>
            {t('donor.book.linkedRequest', { no: requestNo(requestId) })}
          </InlineAlert>
        )}

        <SelectField
          label={t('fields.center')}
          value={centerId}
          onChange={chooseCenter}
          options={(centers ?? []).map((c) => ({ value: String(c.centerId), label: loc(c, 'name', lang) }))}
        />

        {centerId &&
          (slotsState.loading ? (
            <PageLoader />
          ) : slotsState.error ? (
            <ErrorState error={slotsState.error} onRetry={slotsState.reload} />
          ) : dates.length === 0 ? (
            <EmptyState icon={CalendarX2} title={t('donor.book.noSlots')} />
          ) : (
            <>
              <div>
                <p className="field-label flex items-center gap-1.5">
                  <CalendarCheck className="size-[18px]" aria-hidden />
                  {t('fields.date')}
                </p>
                <SelectField
                  icon={CalendarDays}
                  placeholder={t('donor.book.selectDate')}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value)
                    setSlotId(null)
                    setBookError('')
                  }}
                  options={dates.map((d) => ({
                    value: d.date,
                    label: `${formatDate(d.date, lang, { weekday: true })}${d.free === 0 ? ` (${t('donor.book.full')})` : ''}`,
                  }))}
                />
              </div>

              <div>
                <p className="field-label">{t('fields.time')}</p>
                {daySlots.length === 0 ? (
                  <p className="py-4 text-center text-sm text-ink/50">{t('donor.book.noSlotsDay')}</p>
                ) : (
                  <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label={t('fields.time')}>
                    {daySlots.map((s) => {
                      const full = s.remaining === 0
                      const active = s.slotId === slotId
                      return (
                        <button
                          key={s.slotId}
                          role="radio"
                          aria-checked={active}
                          disabled={full}
                          title={full ? t('donor.book.full') : t('donor.book.remaining', { n: s.remaining })}
                          onClick={() => {
                            setSlotId(s.slotId)
                            setBookError('')
                          }}
                          className={`h-12 rounded-xl border text-base font-extrabold transition ${
                            active
                              ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                              : full
                                ? 'border-gray-300 bg-gray-300 text-ink/70'
                                : 'border-gray-300 bg-white text-ink hover:border-brand-400'
                          }`}
                        >
                          <span dir="ltr">{shortTime(s.startTime)}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
                <div className="mt-2 flex items-center gap-4 text-[11px] font-semibold text-ink/50">
                  <span className="flex items-center gap-1"><i className="size-2.5 rounded-full border border-gray-400 bg-white" />{t('donor.book.legendAvailable')}</span>
                  <span className="flex items-center gap-1"><i className="size-2.5 rounded-full bg-brand-600" />{t('donor.book.legendSelected')}</span>
                  <span className="flex items-center gap-1"><i className="size-2.5 rounded-full bg-gray-300" />{t('donor.book.legendFull')}</span>
                </div>
              </div>

              {bookError && <InlineAlert>{bookError}</InlineAlert>}
            </>
          ))}
      </div>

      <div className="mt-auto pb-6 pt-10">
        <Button size="lg" block disabled={!slotId} loading={submitting} onClick={confirm}>
          {submitting ? t('donor.book.confirming') : t('donor.book.confirm')}
        </Button>
      </div>

      <Modal
        open={Boolean(booked)}
        onClose={() => navigate('/donor/appointments')}
        icon={CalendarCheck}
        iconTone="success"
        title={t('donor.book.successTitle')}
        footer={<Button onClick={() => navigate('/donor/appointments')}>{t('donor.book.viewAppointments')}</Button>}
      >
        {booked && (
          <>
            <p className="mb-3 text-center text-sm font-semibold text-ink/70">{t('donor.book.successBody')}</p>
            <div className="divide-y divide-gray-100 rounded-2xl bg-gray-50 px-4">
              <InfoRow icon={Hospital} label={t('fields.center')}>
                {loc(booked.center, 'name', lang)}
              </InfoRow>
              <InfoRow icon={CalendarDays} label={t('fields.date')}>
                {formatDate(booked.slot.date, lang, { weekday: true })}
              </InfoRow>
              <InfoRow icon={Clock} label={t('fields.time')}>
                {formatTimeRange(booked.slot.startTime, booked.slot.endTime, lang)}
              </InfoRow>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
