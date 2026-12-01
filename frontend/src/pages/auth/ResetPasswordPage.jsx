import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/layout/AuthLayout'
import Button from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { InlineAlert, PageLoader } from '../../components/ui/States'
import { Logo } from '../../components/ui/Misc'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { authService } from '../../services'
import { validatePassword } from '../../utils/validators'
import { toAppError } from '../../utils/errors'

/** Opened from the password-reset email link (Supabase logs the user in with a recovery session). */
export default function ResetPasswordPage() {
  const { t } = useI18n()
  const { user, loading, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    const pw = validatePassword(form.password)
    if (pw) errs.password = pw
    if (form.confirmPassword !== form.password) errs.confirmPassword = 'errors.passwordMismatch'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true)
    try {
      await authService.updatePassword(form.password)
      await logout()
      toast.success(t('auth.passwordUpdated'))
      navigate('/login', { replace: true })
    } catch (err) {
      setFormError(t(`errors.${toAppError(err).code}`))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <PageLoader />

  return (
    <AuthLayout>
      <Logo className="mx-auto mt-6 h-12" />
      <h1 className="mt-6 text-center text-2xl font-extrabold text-brand-600">{t('auth.newPasswordTitle')}</h1>
      {!user ? (
        <div className="mt-6 space-y-4">
          <InlineAlert>{t('auth.resetLinkInvalid')}</InlineAlert>
          <Button to="/login" block>
            {t('auth.login')}
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-6 space-y-3.5">
          {formError && <InlineAlert>{formError}</InlineAlert>}
          <TextField
            placeholder={t('fields.newPassword')}
            type="password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            error={errors.password}
            hint={t('placeholders.password')}
            autoComplete="new-password"
          />
          <TextField
            placeholder={t('fields.confirmPassword')}
            type="password"
            value={form.confirmPassword}
            onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
          <Button type="submit" size="lg" block loading={saving}>
            {t('auth.savePassword')}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
