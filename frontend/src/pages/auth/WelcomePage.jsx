import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { Logo } from '../../components/ui/Misc'
import { useI18n } from '../../i18n/I18nProvider'

/** Blood drop with wings, as in the Figma welcome screen */
function DropIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-64 w-auto" aria-hidden>
      <defs>
        <radialGradient id="nabd-glow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#f8d3d6" />
          <stop offset="60%" stopColor="#fcecee" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nabd-drop" cx="38%" cy="55%" r="65%" fx="35%" fy="50%">
          <stop offset="0%" stopColor="#f0525c" />
          <stop offset="45%" stopColor="#c92a2f" />
          <stop offset="100%" stopColor="#7e1219" />
        </radialGradient>
        <linearGradient id="nabd-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity=".85" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* soft pink glow */}
      <circle cx="100" cy="94" r="94" fill="url(#nabd-glow)" />

      {/* angel wings like the Figma design: outline with 3 feathers + small tail line (left wing, mirrored for the right) */}
      <g fill="none" stroke="#b02e28" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <g id="nabd-wing">
          <path d="M95 132 C84 133 70 128 58 120 C48 113 40 102 29 103 C21 104 19 113 26 117 C19 121 21 131 32 129 C27 136 34 142 44 138 C41 145 50 149 60 143 C70 140 82 136 90 134" />
          <path d="M26 117 C36 118 45 121 54 126" />
          <path d="M32 129 C42 130 50 132 58 135" />
          <path d="M70 141 C69 148 69 154 70 160" />
          <path d="M70 146 C73 143 77 143 80 145" />
        </g>
        <use href="#nabd-wing" transform="translate(200 0) scale(-1 1)" />
      </g>

      {/* glossy drop */}
      <path d="M100 22 C93 38 70 60 70 88 a30 30 0 0 0 60 0 C130 60 107 38 100 22 Z" fill="url(#nabd-drop)" />
      <path d="M88 56 C83 65 79 76 79 86 c0 5 5 6 6 2 c3-9 6-18 8-25 c2-5-2-9-5-7 Z" fill="url(#nabd-shine)" opacity=".8" />
    </svg>
  )
}

/** Donor 1 – Welcome screen */
export default function WelcomePage() {
  const { t } = useI18n()
  return (
    <AuthLayout>
      <div className="text-center">
        <div className="mx-auto w-fit rounded-xl bg-white px-4 py-2 shadow-[0_2px_10px_rgba(16,24,40,0.06)]">
          <Logo className="h-16" />
        </div>
        <h1 className="mt-6 text-2xl font-extrabold text-brand-600">{t('auth.welcomeTitle')}</h1>
        <div className="my-6">
          <DropIllustration />
        </div>
        <div className="space-y-3">
          <Button to="/register" size="lg" pill block>
            {t('auth.createAccount')}
          </Button>
          <Button to="/login" variant="outline" size="lg" pill block>
            {t('auth.login')}
          </Button>
        </div>
        <Link
          to="/staff/login"
          className="mt-7 inline-flex items-center gap-1.5 text-sm font-bold text-ink/50 hover:text-brand-600"
        >
          <ShieldCheck className="size-4" aria-hidden />
          {t('auth.staffLink')}
        </Link>
      </div>
    </AuthLayout>
  )
}
