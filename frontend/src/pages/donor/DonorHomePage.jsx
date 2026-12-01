import { Link, useOutletContext } from 'react-router-dom'
import { Bell, ClipboardList } from 'lucide-react'
import { DropFilled, PinFilled, CalendarGrid } from '../../components/ui/FigmaIcons'
import { useAuth } from '../../context/AuthContext'
import { useI18n } from '../../i18n/I18nProvider'
import { LanguageSwitch } from '../../components/ui/Misc'

function Tile({ to, icon: Icon, label, wide = false }) {
  return (
    <Link
      to={to}
      className={`relative flex h-32 flex-col ${wide ? 'col-span-2' : ''} items-center justify-center gap-3.5 rounded-2xl border border-gray-200/90 bg-white text-center shadow-[0_2px_6px_rgba(16,24,40,0.06)] transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md`}
    >
      <Icon className="size-9 text-brand-600" strokeWidth={2.2} aria-hidden />
      <span className="text-[17px] font-extrabold text-ink">{label}</span>
    </Link>
  )
}

/** Donor 2 – Home (Figma "Donor_05 — Donor Home"): greeting, AR/EN, bell, tiles, notification banner */
export default function DonorHomePage() {
  const { user } = useAuth()
  const { t } = useI18n()
  const { unread } = useOutletContext()
  const firstName = (user?.fullName ?? '').split(' ')[0]

  return (
    <div className="pt-5">
      <header className="mb-7 flex items-center justify-between">
        <h1 className="text-[26px] font-extrabold text-ink">{t('donor.home.greeting', { name: firstName })}</h1>
        <div className="flex items-center gap-2.5">
          <LanguageSwitch />
          <Link to="/donor/notifications" className="relative p-1 text-brand-600" aria-label={`${t('donor.notifications.title')} (${unread})`}>
            <Bell className="size-6" strokeWidth={2.2} />
            {unread > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-4">
        <Tile to="/donor/requests" icon={DropFilled} label={t('donor.home.bloodRequests')} />
        <Tile to="/donor/appointments" icon={CalendarGrid} label={t('donor.home.myAppointments')} />
        <Tile to="/donor/centers" icon={PinFilled} label={t('donor.home.centers')} />
        <Tile to="/donor/matching" icon={CalendarGrid} label={t('donor.home.matching')} />
        <Tile to="/donor/history" icon={ClipboardList} label={t('donor.home.history')} wide />
      </section>

      <Link
        to="/donor/notifications"
        className="mt-5 flex items-center justify-between rounded-2xl bg-brand-100 px-5 py-5 transition hover:bg-brand-200/70"
      >
        <div>
          <p className="text-lg font-extrabold text-brand-600">{t('donor.home.notifications')}</p>
          <p className="text-sm font-bold text-ink">
            {unread === 0
              ? t('donor.home.noNewNotifications')
              : unread === 1
                ? t('donor.home.newNotifications')
                : t('donor.home.newNotificationsMany', { n: unread })}
          </p>
        </div>
        <Bell className="size-8 text-brand-600" strokeWidth={2.2} aria-hidden />
      </Link>
    </div>
  )
}
