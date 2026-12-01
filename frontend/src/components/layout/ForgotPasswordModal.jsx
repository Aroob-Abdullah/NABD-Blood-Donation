import { useEffect, useState } from 'react'
import { Mail, KeyRound } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { TextField } from '../ui/Field'
import { InlineAlert } from '../ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { IS_MOCK, authService } from '../../services'
import { validateEmail } from '../../utils/validators'
import { toAppError } from '../../utils/errors'

/** "نسيت كلمة المرور؟" (Figma Donor_04 — Login): sends a reset link by email */
export default function ForgotPasswordModal({ open, onClose, initialEmail = '' }) {
  const { t } = useI18n()
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('') // field error key, e.g. errors.invalidEmail
  const [formError, setFormError] = useState('') // server error message
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (open) {
      setEmail(initialEmail)
      setError('')
      setFormError('')
      setSent(false)
    }
  }, [open, initialEmail])

  const send = async (e) => {
    e?.preventDefault()
    const err = validateEmail(email)
    if (err) return setError(err)
    setFormError('')
    setSending(true)
    try {
      await authService.requestPasswordReset(email)
      setSent(true)
    } catch (ex) {
      setFormError(t(`errors.${toAppError(ex).code}`))
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={KeyRound}
      title={t('auth.resetTitle')}
      size="sm"
      footer={
        sent ? (
          <Button onClick={onClose}>{t('common.close')}</Button>
        ) : (
          <>
            <Button onClick={send} loading={sending}>
              {t('auth.resetSend')}
            </Button>
            <Button variant="outline" onClick={onClose}>
              {t('common.cancel')}
            </Button>
          </>
        )
      }
    >
      {sent ? (
        <div className="space-y-2 text-center text-sm font-semibold">
          <p>{t('auth.resetSent')}</p>
          {IS_MOCK && <p className="text-xs text-ink/50">{t('auth.resetMock')}</p>}
        </div>
      ) : (
        <form onSubmit={send} noValidate className="space-y-3">
          <p className="text-center text-sm font-semibold text-ink/70">{t('auth.resetBody')}</p>
          <TextField
            placeholder={t('fields.email')}
            icon={Mail}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            error={error || undefined}
          />
          {formError && <InlineAlert>{formError}</InlineAlert>}
        </form>
      )}
    </Modal>
  )
}
