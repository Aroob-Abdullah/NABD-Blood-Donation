import { useState } from 'react'
import { CalendarDays, Clock, MapPin, CalendarX, CalendarPlus, History } from 'lucide-react'
import { CalendarGrid } from '../../components/ui/FigmaIcons'
import { MobileHeader } from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/Modal'
import { AppointmentStatusBadge } from '../../components/ui/Badges'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { appointmentService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'
import { formatDate, formatTime, formatTimeRange } from '../../utils/format'
import { toAppError } from '../../utils/errors'

function Row({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-3 py-[1.1rem] text-base font-extrabold text-ink">
      <span className="min-w-0 flex-1">{children}</span>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
        <Icon className="size-5" strokeWidth={2.2} aria-hidden />
      </span>
    </div>
  )
}

/** Figma "Donor_12 — My Appointments" (FR-15) + "Donor_15 — Cancel Appointment Confirmation" (FR-16) */
export default function MyAppointmentsPage() {
  const { t, lang } = useI18n()
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => appointmentService.listMyAppointments(), [])
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const doCancel = async () => {
    setCancelling(true)
    try {
      await appointmentService.cancelAppointment(toCancel.appointmentId)
      toast.success(t('donor.appointments.cancelled'))
      setToCancel(null)
      reload({ silent: true })
    } catch (err) {
      toast.error(t(`errors.${toAppError(err).code}`))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div>
      <MobileHeader
        title={t('donor.appointments.title')}
        backTo="/donor"
        action={
          data?.upcoming.length > 0 && (
            <Button size="icon" variant="ghost" to="/donor/book" aria-label={t('donor.appointments.bookNow')} className="!text-brand-600">
              <CalendarPlus className="size-5" />
            </Button>
          )
        }
      />

      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <>
          {data.upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={t('donor.appointments.none')}
              body={t('donor.appointments.noneBody')}
              action={
                <Button icon={CalendarPlus} to="/donor/book">
                  {t('donor.appointments.bookNow')}
                </Button>
              }
            />
          ) : (
            <div className="space-y-5">
              {data.upcoming.map((a) => (
                <div key={a.appointmentId}>
                  <div className="mb-4 rounded-xl bg-brand-100 py-3.5 text-center text-base font-extrabold text-brand-600">
                    {t('donor.appointments.upcomingLabel')}
                  </div>
                  <article className="card divide-y divide-gray-100 px-4">
                    <Row icon={CalendarGrid}>{loc(a.center, 'name', lang)}</Row>
                    <Row icon={CalendarGrid}>{formatDate(a.slot.date, lang, { weekday: true })}</Row>
                    <Row icon={Clock}>{formatTime(a.slot.startTime, lang)}</Row>
                    <Row icon={MapPin}>
                      <span dir="ltr">{a.bloodType}</span>
                    </Row>
                  </article>
                  <Button variant="outline" size="lg" block icon={CalendarX} onClick={() => setToCancel(a)} className="mt-4">
                    {t('donor.appointments.cancel')}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {data.previous.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-ink/70">
                <History className="size-4" aria-hidden />
                {t('donor.appointments.previous')}
              </h2>
              <div className="card divide-y divide-gray-100">
                {data.previous.map((a) => (
                  <div key={a.appointmentId} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{loc(a.center, 'name', lang)}</p>
                      <p className="text-xs font-semibold text-ink/50">
                        {formatDate(a.slot.date, lang)} • {formatTimeRange(a.slot.startTime, a.slot.endTime, lang)}
                      </p>
                    </div>
                    <AppointmentStatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        onConfirm={doCancel}
        loading={cancelling}
        icon={CalendarX}
        title={t('donor.appointments.cancelTitle')}
        body={
          toCancel &&
          t('donor.appointments.cancelBody', {
            center: loc(toCancel.center, 'name', lang),
            date: formatDate(toCancel.slot.date, lang, { withYear: false }),
            time: formatTime(toCancel.slot.startTime, lang),
          })
        }
        confirmLabel={t('donor.appointments.yesCancel')}
        cancelLabel={t('common.cancel')}
      />
    </div>
  )
}
