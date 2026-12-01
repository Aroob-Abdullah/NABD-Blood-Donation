import { useEffect, useState } from 'react'
import { Hospital, CalendarDays, Clock, Users } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { TextField, SelectField } from '../ui/Field'
import { InlineAlert } from '../ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { slotService } from '../../services'
import { validateSlot } from '../../utils/validators'
import { todayISO, addDays } from '../../utils/format'
import { loc } from '../../utils/localize'
import { toAppError } from '../../utils/errors'

/** Staff 5 – Add / Edit time slot: date, start time, end time, maximum donors (FR-28) */
export default function SlotFormModal({ open, slot, centers, onClose, onSaved }) {
  const { t, lang } = useI18n()
  const [form, setForm] = useState({})
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setErrors({})
    setFormError('')
    setForm(
      slot
        ? { centerId: String(slot.centerId), date: slot.date, startTime: slot.startTime, endTime: slot.endTime, maxDonors: String(slot.maxDonors) }
        : { centerId: centers.length === 1 ? String(centers[0].centerId) : '', date: addDays(todayISO(), 1), startTime: '09:00', endTime: '10:00', maxDonors: '4' },
    )
  }, [open, slot, centers])

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
    setFormError('')
  }

  const submit = async (e) => {
    e?.preventDefault()
    const fieldErrors = validateSlot(form, todayISO())
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) return
    setSaving(true)
    try {
      const saved = await slotService.saveSlot({ ...form, slotId: slot?.slotId })
      onSaved?.(saved)
    } catch (err) {
      const appErr = toAppError(err)
      if (appErr.details?.fields) setErrors(appErr.details.fields)
      setFormError(t(`errors.${appErr.code}`))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={slot ? t('staff.slots.editTitle') : t('staff.slots.addTitle')}
      centered
      footer={
        <>
          <Button onClick={submit} loading={saving}>
            {t('common.save')}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && <InlineAlert>{formError}</InlineAlert>}
        <SelectField
          label={t('fields.center')}
          icon={Hospital}
          options={centers.map((c) => ({ value: String(c.centerId), label: loc(c, 'name', lang) }))}
          value={form.centerId ?? ''}
          onChange={set('centerId')}
          error={errors.centerId}
          required
        />
        <TextField label={t('fields.date')} icon={CalendarDays} type="date" min={todayISO()} value={form.date ?? ''} onChange={set('date')} error={errors.date} required />
        <div className="grid grid-cols-2 gap-3">
          <TextField label={t('fields.startTime')} icon={Clock} type="time" value={form.startTime ?? ''} onChange={set('startTime')} error={errors.startTime} required />
          <TextField label={t('fields.endTime')} icon={Clock} type="time" value={form.endTime ?? ''} onChange={set('endTime')} error={errors.endTime} required />
        </div>
        <TextField
          label={t('fields.maxDonors')}
          icon={Users}
          type="number"
          min={1}
          inputMode="numeric"
          value={form.maxDonors ?? ''}
          onChange={set('maxDonors')}
          error={errors.maxDonors}
          required
        />
      </form>
    </Modal>
  )
}
