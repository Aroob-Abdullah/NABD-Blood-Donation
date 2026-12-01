import { useEffect, useState } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { TextField, SelectField, RadioRow } from '../ui/Field'
import { InlineAlert } from '../ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { stockService } from '../../services'
import { BLOOD_TYPES, STOCK_OPERATION } from '../../utils/constants'
import { validateStockUpdate } from '../../utils/validators'
import { toAppError } from '../../utils/errors'
import { ltr } from '../../utils/format'

/** Staff 2 – Update form: blood type, operation (Add / Reduce), number of units, Update / Cancel (FR-19) */
export default function StockUpdateModal({ open, onClose, onSaved, stock = [], initialType = '' }) {
  const { t } = useI18n()
  const [form, setForm] = useState({ bloodType: '', operation: STOCK_OPERATION.ADD, units: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({ bloodType: initialType, operation: STOCK_OPERATION.ADD, units: '' })
      setErrors({})
      setFormError('')
    }
  }, [open, initialType])

  const current = stock.find((s) => s.bloodType === form.bloodType)?.availableUnits
  const units = Number(form.units)
  const preview =
    current !== undefined && Number.isInteger(units) && units > 0
      ? form.operation === STOCK_OPERATION.ADD
        ? current + units
        : current - units
      : null

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e?.target ? e.target.value : e }))
    setErrors((er) => ({ ...er, [field]: undefined }))
    setFormError('')
  }

  const submit = async (e) => {
    e?.preventDefault()
    const fieldErrors = validateStockUpdate(form)
    setErrors(fieldErrors)
    if (Object.keys(fieldErrors).length) return
    setSaving(true)
    try {
      const row = await stockService.updateStock(form)
      onSaved?.(row)
    } catch (err) {
      setFormError(t(`errors.${toAppError(err).code}`))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('staff.stock.updateTitle')}
      subtitle={t('staff.stock.updateSubtitle')}
      centered
      size="sm"
      footer={
        <>
          <Button onClick={submit} loading={saving}>
            {t('staff.stock.updateBtn')}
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
          label={t('fields.bloodType')}
          options={BLOOD_TYPES.map((b) => ({
            value: b,
            label: `${ltr(b)}  (${t('common.unitsCount', { n: stock.find((s) => s.bloodType === b)?.availableUnits ?? 0 })})`,
          }))}
          value={form.bloodType}
          onChange={set('bloodType')}
          error={errors.bloodType}
          required
        />
        <RadioRow
          label={t('fields.operation')}
          name="stock-operation"
          options={[
            { value: STOCK_OPERATION.ADD, label: t('stockOperation.ADD') },
            { value: STOCK_OPERATION.REDUCE, label: t('stockOperation.REDUCE') },
          ]}
          value={form.operation}
          onChange={set('operation')}
        />
        <TextField
          label={t('fields.units')}
          type="number"
          min={1}
          inputMode="numeric"
          value={form.units}
          onChange={set('units')}
          error={errors.units}
          required
        />
        {preview !== null && (
          <p className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold ${preview < 0 ? 'bg-brand-50 text-brand-700' : 'bg-gray-50 text-ink/70'}`}>
            {preview < 0 ? t('errors.INSUFFICIENT_STOCK') : t('staff.stock.newTotal', { n: preview })}
          </p>
        )}
      </form>
    </Modal>
  )
}
