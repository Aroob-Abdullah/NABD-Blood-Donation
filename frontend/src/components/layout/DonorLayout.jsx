import { useCallback, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { House, ClipboardList, MapPin, Calendar } from 'lucide-react'
import { HomeFilled, PersonFilled } from '../ui/FigmaIcons'
import { useI18n } from '../../i18n/I18nProvider'
import { notificationService } from '../../services'

// Figma bottom bar: active Home is a solid house, "حسابي" is always a solid person
const NAV = [
  { to: '/donor', end: true, icon: House, activeIcon: HomeFilled, key: 'home' },
  { to: '/donor/requests', icon: ClipboardList, key: 'requests' },
  { to: '/donor/centers', icon: MapPin, key: 'centers' },
  { to: '/donor/appointments', icon: Calendar, key: 'appointments' },
  { to: '/donor/profile', icon: PersonFilled, activeIcon: PersonFilled, key: 'profile' },
]

// Main tabs show the bottom bar; inner screens use the back arrow (as in Figma)
const TAB_ROUTES = NAV.map((n) => n.to)
// Screens with the light gray background in Figma
const GRAY_ROUTES = ['/donor/appointments', '/donor/history']

/**
 * Donor shell: a phone-width column (the Figma donor screens are mobile),
 * centered on large screens. Shares the unread notifications count with the pages.
 */
export default function DonorLayout() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const [unread, setUnread] = useState(0)
  const showNav = TAB_ROUTES.includes(pathname.replace(/\/$/, ''))
  const gray = GRAY_ROUTES.includes(pathname)

  const refreshUnread = useCallback(() => {
    notificationService.unreadCount().then(setUnread).catch(() => {})
  }, [])

  useEffect(() => {
    // Scheduler fallback: send any due 24-hour reminders when the donor opens the app
    notificationService.processReminders().catch(() => {}).finally(refreshUnread)
    return notificationService.subscribe(refreshUnread)
  }, [refreshUnread])

  return (
    <div className="min-h-screen bg-surface">
      <div className={`mx-auto flex min-h-screen w-full max-w-md flex-col shadow-[0_0_40px_-20px_rgba(16,24,40,0.25)] ${gray ? 'bg-surface' : 'bg-white'}`}>
        <main className={`flex-1 px-4 ${showNav ? 'pb-24' : 'pb-8'}`}>
          <div className="page-enter" key={pathname}>
            <Outlet context={{ unread, refreshUnread }} />
          </div>
        </main>

        {showNav && (
          <nav
            className="fixed inset-x-0 bottom-0 z-[1000] mx-auto w-full max-w-md border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]"
            aria-label="bottom"
          >
            <div className="grid grid-cols-5">
              {NAV.map(({ to, end, icon: Icon, activeIcon: ActiveIcon, key }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1 pb-2.5 pt-3 text-xs font-bold transition ${isActive ? 'text-brand-600' : 'text-ink'}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && ActiveIcon ? (
                        <ActiveIcon className="size-6" />
                      ) : (
                        <Icon className="size-6" strokeWidth={1.9} aria-hidden />
                      )}
                      {t(`donor.nav.${key}`)}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </div>
    </div>
  )
}
