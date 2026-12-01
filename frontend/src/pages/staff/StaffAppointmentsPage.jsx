import { useState } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays, Info } from 'lucide-react'
import Button from '../../components/ui/Button'
import OutcomeModal from '../../components/staff/OutcomeModal'
import { AppointmentStatusBadge } from '../../components/ui/Badges'
import { EmptyState, ErrorState, InlineAlert, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { appointmentService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { APPOINTMENT_STATUS } from '../../utils/constants'
import { loc } from '../../utils/localize'
import { addDays, formatDate, formatTime, todayISO } from '../../utils/format'

/** Staff 5 – Donor appointments of a day + Update status (UC-14 FR-23, UC-15 FR-24) */
export default function StaffAppointmentsPage() {
  const { t, lang, isRTL } = useI18n()
  const toast = useToast()
  const [date, setDate] = useState(todayISO())
  const { data, loading, error, reload } = useAsync(() => appointmentService.listBankAppointments(date), [date])
  const [selected, setSelected] = useState(null)

  const Prev = isRTL ? ChevronRight : ChevronLeft
  const Next = isRTL ? ChevronLeft : ChevronRight
  const isFuture = date > todayISO()
  const pending = (data ?? []).filter((a) => a.status === APPOINTMENT_STATUS.SCHEDULED).length

  if (selected) {
    return (
      <OutcomeModal
        appointment={selected}
        onClose={() => setSelected(null)}
        onSaved={(updated) => {
          toast.success(updated.status === APPOINTMENT_STATUS.COMPLETED ? t('staff.appointments.savedCompleted') : t('staff.appointments.saved'))
          setSelected(null)
          reload({ silent: true })
        }}
      />
    )
  }

  return (
    <div>
      {/* Figma "Staff_11 — Donor Appointments" */}
      <h1 className="mb-1 text-center text-[36px] font-extrabold leading-tight text-brand-600">{t('staff.appointments.title')}</h1>
      <p className="mb-5 text-center text-xs font-semibold text-ink/50">{t('staff.appointments.subtitle')}</p>

      <div className="mb-6 flex items-center justify-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => setDate((d) => addDays(d, -1))} aria-label={t('staff.appointments.prevDay')}>
          <Prev className="size-5" />
        </Button>
        <label className="relative flex min-w-72 cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white px-5 py-3 shadow-[0_2px_8px_rgba(16,24,40,0.08)]">
          <span className="text-base font-extrabold text-ink">{formatDate(date, lang, { weekday: true })}</span>
          <span className="flex size-8 items-center justify-center rounded-lg border border-gray-200 text-ink">
            <CalendarDays className="size-4" aria-hidden />
          </span>
          <input
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            onClick={(e) => e.currentTarget.showPicker?.()}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={t('fields.date')}
          />
        </label>
        <Button variant="ghost" size="icon" onClick={() => setDate((d) => addDays(d, 1))} aria-label={t('staff.appointments.nextDay')}>
          <Next className="size-5" />
        </Button>
      </div>
      <div className="-mt-3 mb-4 flex items-center justify-center gap-3 text-xs font-semibold text-ink/50">
        {data && <span>{t('staff.appointments.summary', { total: data.length, scheduled: pending })}</span>}
        {date !== todayISO() && (
          <button onClick={() => setDate(todayISO())} className="font-bold text-brand-600 hover:underline">
            {t('common.today')}
          </button>
        )}
      </div>

      {isFuture && data?.length > 0 && (
        <div className="mb-4">
          <InlineAlert tone="info" icon={Info}>
            {t('staff.appointments.futureNote')}
          </InlineAlert>
        </div>
      )}

      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState icon={CalendarDays} title={t('staff.appointments.empty')} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-y-3 text-base">
            <thead className="text-sm text-ink/70">
              <tr className="[&>th]:bg-gray-100 [&>th]:px-4 [&>th]:py-3 [&>th]:text-start [&>th]:font-bold [&>th:first-child]:rounded-s-xl [&>th:last-child]:rounded-e-xl">
                <th>{t('fields.time')}</th>
                <th>{t('fields.donorName')}</th>
                <th>{t('fields.bloodType')}</th>
                <th>{t('fields.status')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((a) => {
                const canUpdate = a.status === APPOINTMENT_STATUS.SCHEDULED && !isFuture
                return (
                  <tr
                    key={a.appointmentId}
                    title={canUpdate ? t('staff.appointments.update') : loc(a.center, 'name', lang)}
                    onClick={canUpdate ? () => setSelected(a) : undefined}
                    onKeyDown={canUpdate ? (e) => e.key === 'Enter' && setSelected(a) : undefined}
                    tabIndex={canUpdate ? 0 : undefined}
                    className={`${canUpdate ? 'cursor-pointer hover:[&>td]:border-brand-200 hover:[&>td]:bg-brand-50/40 focus:outline-none focus-visible:[&>td]:border-brand-300' : ''} [&>td]:border-y [&>td]:border-gray-100 [&>td]:bg-white [&>td]:px-5 [&>td]:py-4 [&>td:first-child]:rounded-s-xl [&>td:first-child]:border-s [&>td:last-child]:rounded-e-xl [&>td:last-child]:border-e shadow-[0_1px_3px_rgba(16,24,40,0.06)]`}
                  >
                    <td className="whitespace-nowrap font-extrabold">{formatTime(a.slot.startTime, lang)}</td>
                    <td>
                      <p className="font-bold">{a.donor.fullName}</p>
                      <p dir="ltr" className="text-start text-[11px] font-semibold text-ink/45">{a.donor.phoneNumber}</p>
                    </td>
                    <td dir="ltr" className="text-start font-extrabold">{a.donor.bloodType}</td>
                    <td><AppointmentStatusBadge status={a.status} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {!isFuture && pending > 0 && <p className="mt-2 text-center text-xs font-semibold text-ink/45">{t('staff.appointments.clickHint')}</p>}
        </div>
      )}
    </div>
  )
}
