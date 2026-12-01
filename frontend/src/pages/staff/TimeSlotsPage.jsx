import { useMemo, useState } from 'react'
import { Pencil, Trash2, Clock, CalendarDays } from 'lucide-react'
import Button from '../../components/ui/Button'
import SlotFormModal from '../../components/staff/SlotFormModal'
import { ConfirmDialog } from '../../components/ui/Modal'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { centerService, slotService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'
import { formatDate, formatTimeRange } from '../../utils/format'
import { toAppError } from '../../utils/errors'

/** Staff – Manage available times (Figma "إدارة الأوقات المتاحة"): date, time range, capacity, edit / delete, add (UC-19, FR-28) */
export default function TimeSlotsPage() {
  const { t, lang } = useI18n()
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(async () => {
    const [slots, centers] = await Promise.all([slotService.listBankSlots(), centerService.listMyBankCenters()])
    return { slots, centers }
  }, [])
  const [centerFilter, setCenterFilter] = useState('')
  const [form, setForm] = useState({ open: false, slot: null })
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const slots = useMemo(
    () =>
      (data?.slots ?? [])
        .filter((s) => !centerFilter || String(s.centerId) === centerFilter)
        .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)),
    [data, centerFilter],
  )

  const doDelete = async () => {
    setDeleting(true)
    try {
      await slotService.deleteSlot(toDelete.slotId)
      toast.success(t('staff.slots.deleted'))
      setToDelete(null)
      reload({ silent: true })
    } catch (err) {
      toast.error(t(`errors.${toAppError(err).code}`))
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <PageLoader />
  if (error) return <ErrorState error={error} onRetry={reload} />

  return (
    <div className="mx-auto max-w-2xl pb-6">
      {/* Figma "إدارة الأوقات المتاحة": centered title, gray panel with slot cards, full-width add button */}
      <h1 className="mb-8 mt-2 text-center text-[40px] font-extrabold leading-tight text-brand-600">{t('staff.slots.title')}</h1>

      {data.centers.length > 1 && (
        <div className="mb-4 flex flex-wrap justify-center gap-2">
          {[{ centerId: '', label: t('staff.slots.allCenters') }, ...data.centers.map((c) => ({ centerId: String(c.centerId), label: loc(c, 'name', lang) }))].map((c) => (
            <button
              key={c.centerId || 'all'}
              onClick={() => setCenterFilter(c.centerId)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                centerFilter === c.centerId ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200 bg-white text-ink/70 hover:border-brand-300'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <section className="rounded-3xl border border-gray-200/70 bg-gray-100/80 px-6 py-6">
        <h2 className="mb-4 text-center text-xl font-extrabold text-ink">{t('staff.slots.listTitle')}</h2>
        {slots.length === 0 ? (
          <EmptyState icon={Clock} title={t('staff.slots.empty')} />
        ) : (
          <div className="-mx-2 max-h-[52vh] space-y-3 overflow-y-auto px-2 pb-1">
            {slots.map((s) => {
              const full = s.remaining === 0
              return (
                <article key={s.slotId} className="flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-lg font-extrabold text-ink">
                      {formatDate(s.date, lang)}
                      <CalendarDays className="size-5 shrink-0" strokeWidth={2.2} aria-hidden />
                    </p>
                    <p className="mt-1 text-base font-extrabold text-ink">{formatTimeRange(s.startTime, s.endTime, lang)}</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink/70">
                      {t('staff.slots.capacity', { n: s.maxDonors })}
                      {s.currentBookings > 0 && (
                        <span className={`ms-2 ${full ? 'font-bold text-brand-700' : 'text-ink/50'}`}>
                          • {t('staff.slots.bookedShort', { n: s.currentBookings })}
                        </span>
                      )}
                      {data.centers.length > 1 && <span className="ms-2 text-ink/45">• {loc(s.center, 'name', lang)}</span>}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <button
                      onClick={() => setToDelete(s)}
                      className="flex size-11 items-center justify-center rounded-xl border-[1.5px] border-brand-600 bg-white text-brand-600 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-35"
                      aria-label={t('common.delete')}
                      disabled={s.currentBookings > 0}
                      title={s.currentBookings > 0 ? t('errors.SLOT_HAS_BOOKINGS') : t('common.delete')}
                    >
                      <Trash2 className="size-[18px]" />
                    </button>
                    <button
                      onClick={() => setForm({ open: true, slot: s })}
                      className="flex size-11 items-center justify-center rounded-xl bg-gray-100 text-ink transition hover:bg-gray-200"
                      aria-label={t('common.edit')}
                      title={t('common.edit')}
                    >
                      <Pencil className="size-[18px]" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <Button size="lg" block className="mt-10 !text-lg" onClick={() => setForm({ open: true, slot: null })}>
        {t('staff.slots.addFull')}
      </Button>

      <SlotFormModal
        open={form.open}
        slot={form.slot}
        centers={data.centers}
        onClose={() => setForm({ open: false, slot: null })}
        onSaved={() => {
          toast.success(t('staff.slots.saved'))
          setForm({ open: false, slot: null })
          reload({ silent: true })
        }}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={doDelete}
        loading={deleting}
        icon={Trash2}
        title={t('staff.slots.deleteTitle')}
        body={toDelete && `${t('staff.slots.deleteBody')} ${formatDate(toDelete.date, lang, { withYear: false })} • ${formatTimeRange(toDelete.startTime, toDelete.endTime, lang)}`}
        confirmLabel={t('common.delete')}
      />
    </div>
  )
}
