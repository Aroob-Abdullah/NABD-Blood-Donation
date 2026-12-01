import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, ArrowLeftRight } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import DemoAccounts from '../../components/layout/DemoAccounts'
import Button from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { InlineAlert } from '../../components/ui/States'
import { Logo } from '../../components/ui/Misc'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { validateLogin } from '../../utils/validators'
import { toAppError } from '../../utils/errors'

/** Staff 1 – Login (FR-03) — Figma "Staff_01 — Staff Login". Accounts are created in advance by the administration. */
export default function StaffLoginPage() {
  const { t, lang } = useI18n()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
      await login(form.email, form.password, { staffOnly: true })
      const from = location.state?.from
      navigate(from && from.startsWith('/staff') ? from : '/staff', { replace: true })
    } catch (err) {
      setFormError(t(`errors.${toAppError(err).code}`))
      setForm((f) => ({ ...f, password: '' }))
    } finally {
      setSubmitting(false)
    }
  }

  const label = (en, ar) => (lang === 'en' ? en : ar)

  return (
    <AuthLayout
      variant="card"
      after={
        <>
          {/* not in the Figma card: link back to donor login + demo accounts (mock mode only) */}
          <div className="mt-5 text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink/50 hover:text-brand-600">
              <ArrowLeftRight className="size-3.5" aria-hidden />
              {t('auth.donorLink')}
            </Link>
          </div>
          <DemoAccounts
            accounts={[
              { label: label('Riyadh bank', 'بنك الرياض'), email: 'staff@nabd.sa', password: 'Staff@123' },
              { label: label('Jeddah bank', 'بنك جدة'), email: 'staff.jeddah@nabd.sa', password: 'Staff@123' },
              { label: label('Eastern bank', 'بنك الشرقية'), email: 'staff.east@nabd.sa', password: 'Staff@123' },
            ]}
            onPick={(a) => setForm({ email: a.email, password: a.password })}
          />
        </>
      }
    >
      {/* Figma "Staff_01 — Staff Login" */}
      <Logo className="mx-auto h-14" />
      <h1 className="mt-3 text-center text-[26px] font-extrabold text-brand-600">{t('auth.staffLoginTitle')}</h1>
      <form onSubmit={submit} noValidate className="mt-6 space-y-3.5">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <TextField
          placeholder={t('fields.email')}
          icon={Mail}
          type="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          autoComplete="username"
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
        <Button type="submit" size="lg" block loading={submitting} className="!mt-5">
          {submitting ? t('auth.loggingIn') : t('auth.login')}
        </Button>
      </form>
    </AuthLayout>
  )
}
