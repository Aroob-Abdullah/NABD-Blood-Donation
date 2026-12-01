import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MobileHeader } from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import { TextField, SelectField } from '../../components/ui/Field'
import { InlineAlert } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { profileService } from '../../services'
import { REGIONS } from '../../utils/constants'
import { validateProfile } from '../../utils/validators'
import { ERROR_CODES, toAppError } from '../../utils/errors'

/** Donor 6 — Edit information (Figma "Donor_07 — Edit Profile"; FR-05). Empty required fields are rejected (TC-10). */
export default function EditProfilePage() {
  const { t } = useI18n()
  const { user, setUser } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: user.fullName ?? '',
    phoneNumber: user.phoneNumber ?? '',
    email: user.email ?? '',
    region: user.region ?? '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setFormError('')
    const fieldErrors = validateProfile(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) {
      setFormError(t('errors.VALIDATION'))
      return
    }
    setSaving(true)
    try {
      const { user: updated, emailChangePending } = await profileService.updateMyProfile(form)
      setUser(updated)
      toast.success(emailChangePending ? t('donor.profile.emailChangeSent') : t('donor.profile.saved'))
      navigate('/donor/profile')
    } catch (err) {
      const appErr = toAppError(err)
      if (appErr.code === ERROR_CODES.EMAIL_EXISTS) setErrors((er) => ({ ...er, email: 'errors.EMAIL_EXISTS' }))
      if (appErr.details?.fields) setErrors(appErr.details.fields)
      setFormError(t(`errors.${appErr.code}`))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-h-[calc(100vh-2rem)] flex-col">
      <MobileHeader title={t('donor.profile.editTitle')} backTo="/donor/profile" />
      <div className="space-y-4">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <TextField label={t('fields.fullName')} value={form.fullName} onChange={set('fullName')} error={errors.fullName} />
        <TextField
          label={t('fields.phoneNumber')}
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={form.phoneNumber}
          onChange={set('phoneNumber')}
          error={errors.phoneNumber}
        />
        <TextField label={t('fields.email')} type="email" value={form.email} onChange={set('email')} error={errors.email} />
        <SelectField
          label={t('fields.region')}
          options={REGIONS.map((r) => ({ value: r, label: t(`regions.${r}`) }))}
          value={form.region}
          onChange={set('region')}
          error={errors.region}
        />
        <p className="text-xs font-semibold text-ink/50">
          {t('fields.bloodType')}: <span dir="ltr" className="font-extrabold text-ink">{user.bloodType}</span> — {t('donor.profile.bloodTypeLocked')}
        </p>
      </div>
      <div className="mt-auto pb-6 pt-10">
        <Button type="submit" size="lg" block loading={saving}>
          {saving ? t('common.saving') : t('donor.profile.saveChanges')}
        </Button>
      </div>
    </form>
  )
}
