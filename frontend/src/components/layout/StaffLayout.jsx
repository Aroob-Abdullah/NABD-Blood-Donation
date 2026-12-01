import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { House, Droplet, Calendar, Users, Clock, Bell, LogOut, Menu, X, Building2 } from 'lucide-react'
import { Logo, LanguageSwitch } from '../ui/Misc'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { loc } from '../../utils/localize'

const NAV = [
  { to: '/staff', end: true, icon: House, key: 'home' },
  { to: '/staff/stock', icon: Droplet, key: 'stock' },
  { to: '/staff/requests', icon: Calendar, key: 'requests' },
  { to: '/staff/appointments', icon: Users, key: 'appointments' },
  { to: '/staff/slots', icon: Clock, key: 'slots' },
  { to: '/staff/notifications', icon: Bell, key: 'notifications' },
]

function Sidebar({ onNavigate, onLogout }) {
  const { t } = useI18n()
  return (
    <div className="staff-sidebar flex h-full flex-col text-white">
      {/* Figma staff sidebar: white logo block, divider, white pill for the active item */}
      <div className="bg-white px-5 py-5">
        <Logo className="mx-auto h-16" />
      </div>
      <div className="mx-6 mb-5 mt-6 border-t border-white/60" aria-hidden />
      <nav className="flex-1 space-y-2 px-4" aria-label="staff">
        {NAV.map(({ to, end, icon: Icon, key }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-bold transition ${
                isActive ? 'bg-white text-brand-600 shadow-sm' : 'text-white hover:bg-white/10'
              }`
            }
          >
            <Icon className="size-5 shrink-0" strokeWidth={1.9} aria-hidden />
            {t(`staff.nav.${key}`)}
          </NavLink>
        ))}
      </nav>
      <div className="p-4">
        <button
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-white/85 px-3 py-3 text-[15px] font-bold text-white transition hover:bg-white/10"
        >
          <LogOut className="size-[18px] rtl:rotate-180" aria-hidden />
          {t('common.logout')}
        </button>
      </div>
    </div>
  )
}

export default function StaffLayout() {
  const { t, lang } = useI18n()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [location.pathname])

  const handleLogout = async () => {
    await logout()
    navigate('/staff/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 lg:block">
        <Sidebar onLogout={handleLogout} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-[1400] lg:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-hidden />
          <aside className="page-enter absolute inset-y-0 start-0 w-72 shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute end-3 top-3 z-10 rounded-lg bg-white/10 p-1.5 text-white"
              aria-label={t('common.close')}
            >
              <X className="size-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-[1000] border-b border-gray-200 bg-white">
          <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-2">
              <button onClick={() => setOpen(true)} className="rounded-xl p-2 text-ink/70 hover:bg-black/5 lg:hidden" aria-label="menu">
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-lg font-extrabold text-ink">{t('staff.dashboard.welcome', { name: user?.fullName ?? '' })}</p>
                <p className="flex items-center gap-1 truncate text-xs text-ink/50">
                  <Building2 className="size-3.5 shrink-0" aria-hidden />
                  {loc(user, 'bankName', lang)}
                </p>
              </div>
            </div>
            <LanguageSwitch />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8">
          <div className="page-enter" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
