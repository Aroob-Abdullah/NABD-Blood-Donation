import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, Pencil, MapPin, Globe, ChevronDown, Phone, Mail } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'

const rowCls = 'flex h-[3.25rem] w-full items-center justify-between gap-3 rounded-xl border-[1.5px] border-gray-200 bg-white px-4 text-start text-base font-extrabold shadow-[0_1px_2px_rgba(16,24,40,0.05)] text-ink transition hover:border-brand-200 hover:bg-brand-50/40'

function MenuRow({ icon: Icon, children, to, onClick, expanded }) {
  const inner = (
    <>
      <span className="min-w-0 flex-1">{children}</span>
      <Icon className="size-5 shrink-0 text-ink" aria-hidden />
    </>
  )
  if (to)
    return (
      <Link to={to} className={rowCls}>
        {inner}
      </Link>
    )
  return (
    <button onClick={onClick} className={rowCls} aria-expanded={expanded}>
      {inner}
    </button>
  )
}

/** Donor 6 — Profile (Figma "Donor_06 — Profile"; UC-04, FR-05) */
export default function ProfilePage() {
  const { t, lang, toggleLang } = useI18n()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showInfo, setShowInfo] = useState(false)

  const handleLogout = async () => {
    await logout()
    // back to the Welcome screen (blood drop), like the Figma flow: Welcome → Login
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col">
      <MobileHeader title={t('donor.profile.title')} backTo="/donor" />
      <div className="flex flex-col items-center pb-8 pt-2 text-center">
        <div className="flex size-24 items-center justify-center rounded-full bg-navy text-white">
          <UserRound className="size-12 fill-white" aria-hidden />
        </div>
        <h2 className="mt-3 text-2xl font-extrabold text-navy">{user.fullName}</h2>
        <span dir="ltr" className="mt-2 rounded-full bg-brand-600 px-6 py-0.5 text-base font-extrabold text-white">
          {user.bloodType}
        </span>
      </div>

      <div className="space-y-3">
        <MenuRow icon={showInfo ? ChevronDown : UserRound} onClick={() => setShowInfo((s) => !s)} expanded={showInfo}>
          {t('donor.profile.personalInfo')}
        </MenuRow>
        {showInfo && (
          <div className="space-y-2 rounded-xl bg-gray-50 px-4 py-3 text-sm font-bold">
            <p className="flex items-center gap-2">
              <UserRound className="size-4 text-ink/60" aria-hidden />
              {user.fullName}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="size-4 text-ink/60" aria-hidden />
              <span dir="ltr">{user.phoneNumber}</span>
            </p>
            <p className="flex items-center gap-2 break-all">
              <Mail className="size-4 shrink-0 text-ink/60" aria-hidden />
              <span dir="ltr">{user.email}</span>
            </p>
          </div>
        )}
        <MenuRow icon={Pencil} to="/donor/profile/edit">
          {t('donor.profile.editInfo')}
        </MenuRow>
        <MenuRow icon={MapPin} to="/donor/profile/edit">
          {t('donor.profile.regionItem', { region: t(`regions.${user.region}`) })}
        </MenuRow>
        <MenuRow icon={Globe} onClick={toggleLang}>
          {t('donor.profile.languageItem')} / {lang === 'ar' ? 'EN' : 'عربي'}{' '}
          <span className="font-semibold text-ink/60">/ {lang === 'ar' ? 'عربي' : 'EN'}</span>
        </MenuRow>
      </div>

      <Button variant="outline" size="lg" block className="mt-auto" onClick={handleLogout}>
        {t('common.logout')}
      </Button>
    </div>
  )
}
