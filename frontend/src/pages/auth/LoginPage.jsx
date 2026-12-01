import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, ShieldCheck } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import DemoAccounts from '../../components/layout/DemoAccounts'
import ForgotPasswordModal from '../../components/layout/ForgotPasswordModal'
import Button from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { InlineAlert } from '../../components/ui/States'
import { Logo } from '../../components/ui/Misc'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { validateLogin } from '../../utils/validators'
import { toAppError } from '../../utils/errors'
import { homeFor } from '../../app/guards'

/** UC-02 Log In (FR-03) — Figma "Donor_04 — Login" */
export default function LoginPage() {
  const { t, lang } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: location.state?.email ?? '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setFormError('')
    const fieldErrors = validateLogin(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) return
    setSubmitting(true)
    try {
      const user = await login(form.email, form.password)
      const from = location.state?.from
      const home = homeFor(user)
      navigate(from && from.startsWith(home) ? from : home, { replace: true })
    } catch (err) {
      setFormError(t(`errors.${toAppError(err).code}`))
      setForm((f) => ({ ...f, password: '' }))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="pt-8">
        <Logo className="mx-auto h-14" />
        <h1 className="mt-8 text-center text-2xl font-extrabold text-brand-600">{t('auth.loginTitle')}</h1>
      </div>
      <form onSubmit={submit} noValidate className="mt-7 space-y-3.5">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <TextField
          placeholder={t('fields.email')}
          icon={Mail}
          type="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          autoComplete="email"
        />
        <TextField
          placeholder={t('fields.password')}
          type="password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
          autoComplete="current-password"
          passwordIcon="lock"
        />
        <div className="pt-2 text-center">
          <button type="button" onClick={() => setForgotOpen(true)} className="text-sm font-bold text-navy hover:underline">
            {t('auth.forgotPassword')}
          </button>
        </div>
        <Button type="submit" size="lg" block loading={submitting}>
          {submitting ? t('auth.loggingIn') : t('auth.loginSubmit')}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm font-semibold text-ink/60">
        {t('auth.noAccount')}{' '}
        <Link to="/register" className="font-bold text-brand-600 hover:underline">
          {t('auth.createAccount')}
        </Link>
      </p>
      <div className="mt-3 text-center">
        <Link to="/staff/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink/45 hover:text-brand-600">
          <ShieldCheck className="size-3.5" aria-hidden />
          {t('auth.staffLink')}
        </Link>
      </div>

      <DemoAccounts
        accounts={[{ label: lang === 'en' ? 'Donor (A+, Riyadh)' : 'متبرع (A+، الرياض)', email: 'donor@nabd.sa', password: 'Donor@123' }]}
        onPick={(a) => setForm({ email: a.email, password: a.password })}
      />
      <ForgotPasswordModal open={forgotOpen} onClose={() => setForgotOpen(false)} initialEmail={form.email} />
    </AuthLayout>
  )
}
