import { useState } from 'react'
import { Link } from 'react-router-dom'
import { UserRound, Smartphone, Mail, Droplet, MapPin, CheckCircle2 } from 'lucide-react'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { TextField, SelectField } from '../../components/ui/Field'
import { InlineAlert } from '../../components/ui/States'
import { Logo } from '../../components/ui/Misc'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { BLOOD_TYPES, REGIONS } from '../../utils/constants'
import { validateRegistration } from '../../utils/validators'
import { ERROR_CODES, toAppError } from '../../utils/errors'

const EMPTY = { fullName: '', phoneNumber: '', email: '', password: '', bloodType: '', region: '' }

/** UC-01 Register Account (FR-01, FR-02) — Figma "Donor_02 — Create Account" */
export default function RegisterPage() {
  const { t } = useI18n()
  const { register } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(null)

  const set = (field) => (e) => {
    const value = e?.target ? e.target.value : e
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setFormError('')
    const fieldErrors = validateRegistration(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) {
      setFormError(t('errors.VALIDATION'))
      return
    }
    setSubmitting(true)
    try {
      const result = await register(form)
      setDone({ email: form.email.trim(), needsEmailConfirmation: result?.needsEmailConfirmation })
    } catch (err) {
      const appErr = toAppError(err)
      if (appErr.code === ERROR_CODES.EMAIL_EXISTS) setErrors((er) => ({ ...er, email: 'errors.EMAIL_EXISTS' }))
      if (appErr.details?.fields) setErrors(appErr.details.fields)
      setFormError(t(`errors.${appErr.code}`))
    } finally {
      setSubmitting(false)
    }
  }

  // Figma "Donor_03 — Registration Success"
  if (done) {
    return (
      <AuthLayout>
        <div className="flex min-h-[70vh] flex-col items-center text-center">
          <Logo className="mt-10 h-12" />
          <CheckCircle2 className="mt-8 size-24 text-green-600" strokeWidth={1.4} aria-hidden />
          <h1 className="mt-5 text-2xl font-extrabold text-green-600">{t('auth.successTitle')}</h1>
          <p className="mt-2 max-w-[16rem] text-[15px] font-bold leading-relaxed text-ink">
            {done.needsEmailConfirmation ? t('auth.successCheckEmail', { email: done.email }) : t('auth.successBody')}
          </p>
          <Button to="/login" state={{ email: done.email }} size="lg" block className="mt-auto">
            {t('auth.login')}
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <Logo className="mx-auto h-12" />
      <h1 className="mt-3 text-center text-2xl font-extrabold text-brand-600">{t('auth.registerTitle')}</h1>

      <form onSubmit={submit} noValidate className="mt-6 space-y-3.5">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <TextField
          placeholder={t('fields.fullName')}
          icon={UserRound}
          value={form.fullName}
          onChange={set('fullName')}
          error={errors.fullName}
          autoComplete="name"
        />
        <TextField
          placeholder={t('fields.phoneNumber')}
          icon={Smartphone}
          type="tel"
          inputMode="numeric"
          value={form.phoneNumber}
          onChange={set('phoneNumber')}
          error={errors.phoneNumber}
          autoComplete="tel"
          maxLength={10}
        />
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
          autoComplete="new-password"
        />
        <SelectField
          placeholder={t('fields.bloodType')}
          icon={Droplet}
          options={BLOOD_TYPES.map((b) => ({ value: b, label: b }))}
          value={form.bloodType}
          onChange={set('bloodType')}
          error={errors.bloodType}
        />
        <SelectField
          placeholder={t('fields.region')}
          icon={MapPin}
          options={REGIONS.map((r) => ({ value: r, label: t(`regions.${r}`) }))}
          value={form.region}
          onChange={set('region')}
          error={errors.region}
        />
        <Button type="submit" size="lg" block loading={submitting} className="!mt-5">
          {submitting ? t('auth.creating') : t('auth.registerSubmit')}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm font-semibold text-ink/60">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="font-bold text-brand-600 hover:underline">
          {t('auth.login')}
        </Link>
      </p>
    </AuthLayout>
  )
}
