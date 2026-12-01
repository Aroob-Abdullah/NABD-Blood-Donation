import { Link } from 'react-router-dom'
import { Droplet, ClipboardList, CalendarDays, Bell, Plus, Clock, RefreshCw } from 'lucide-react'
import StatCard from '../../components/staff/StatCard'
import Button from '../../components/ui/Button'
import { ErrorState } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { dashboardService, stockService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { LOW_STOCK_THRESHOLD } from '../../utils/constants'
import { formatDate, todayISO } from '../../utils/format'

/** Staff 1 – Dashboard: key numbers at a glance */
export default function StaffDashboardPage() {
  const { t, lang } = useI18n()
  const { data, error, reload } = useAsync(async () => {
    const [stats, stock] = await Promise.all([dashboardService.staffStats(), stockService.listStock()])
    return { stats, stock }
  }, [])

  if (error) return <ErrorState error={error} onRetry={reload} />
  const s = data?.stats
  const max = Math.max(1, ...(data?.stock ?? []).map((x) => x.availableUnits))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-brand-700 sm:text-2xl">{t('staff.nav.home')}</h1>
        <p className="text-sm text-ink/50">{formatDate(todayISO(), lang, { weekday: true })}</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          to="/staff/stock"
          icon={Droplet}
          label={t('staff.dashboard.stock')}
          value={s?.totalUnits}
          sub={s?.lowStockTypes ? t('staff.dashboard.lowStock', { n: s.lowStockTypes }) : null}
          subTone="warn"
        />
        <StatCard to="/staff/requests" icon={ClipboardList} label={t('staff.dashboard.activeRequests')} value={s?.activeRequests} />
        <StatCard
          to="/staff/appointments"
          icon={CalendarDays}
          label={t('staff.dashboard.todayAppointments')}
          value={s?.todayAppointments}
          sub={s?.todayPending ? t('staff.dashboard.pending', { n: s.todayPending }) : null}
        />
        <StatCard
          to="/staff/notifications"
          icon={Bell}
          label={t('staff.dashboard.notifications')}
          value={s?.notificationsToday}
          sub={s?.failedToday ? t('staff.dashboard.failed', { n: s.failedToday }) : null}
          subTone="alert"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">{t('staff.dashboard.stockOverview')}</h2>
            <Link to="/staff/stock" className="text-sm font-semibold text-brand-700 hover:underline">
              {t('common.viewDetails')}
            </Link>
          </div>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
            {(data?.stock ?? []).map((x) => {
              const low = x.availableUnits < LOW_STOCK_THRESHOLD
              return (
                <div key={x.bloodType} className="flex flex-col items-center gap-1.5">
                  <span className="text-xs font-bold text-ink/70">{x.availableUnits}</span>
                  <div className="flex h-28 w-full max-w-10 items-end overflow-hidden rounded-lg bg-brand-50">
                    <div
                      className={`w-full rounded-lg transition-all ${low ? 'bg-amber-400' : 'bg-gradient-to-t from-brand-700 to-brand-500'}`}
                      style={{ height: `${Math.max(6, (x.availableUnits / max) * 100)}%` }}
                    />
                  </div>
                  <span dir="ltr" className="text-sm font-bold">
                    {x.bloodType}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <div className="card p-5">
          <h2 className="mb-4 font-bold">{t('staff.dashboard.quickActions')}</h2>
          <div className="space-y-2">
            <Button to="/staff/requests/new" block icon={Plus}>
              {t('staff.dashboard.newRequest')}
            </Button>
            <Button to="/staff/stock" variant="outline" block icon={RefreshCw}>
              {t('staff.dashboard.updateStock')}
            </Button>
            <Button to="/staff/slots" variant="outline" block icon={Clock}>
              {t('staff.dashboard.addSlot')}
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
