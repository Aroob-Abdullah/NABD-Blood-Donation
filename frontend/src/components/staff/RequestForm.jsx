import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { TextField, SelectField, ChoiceField } from '../ui/Field'
import { useI18n } from '../../i18n/I18nProvider'
import { requestService } from '../../services'
import { BLOOD_TYPES, URGENCY_LEVELS } from '../../utils/constants'
import { loc } from '../../utils/localize'
import { ltr } from '../../utils/format'

// Figma "Staff_05 — Create Blood Request": tinted chips, the chosen one gets a strong border
const URGENCY_STYLE = {
  URGENT: { activeClass: 'border-brand-600 bg-brand-100 text-brand-700 shadow-sm', idleClass: 'border-transparent bg-brand-100/70 text-brand-700' },
  MEDIUM: { activeClass: 'border-amber-500 bg-amber-100 text-amber-800 shadow-sm', idleClass: 'border-transparent bg-amber-100/70 text-amber-700' },
  NORMAL: { activeClass: 'border-slate-500 bg-slate-200 text-slate-800 shadow-sm', idleClass: 'border-transparent bg-slate-200/70 text-slate-600' },
}
const URGENCY_ORDER = ['URGENT', 'MEDIUM', 'NORMAL']

/** Form used by Staff 3 (create) and Staff 4 (edit): blood type, units, urgency, donation center */
export default function RequestForm({ value, onChange, errors = {}, centers = [], showMatchPreview = false }) {
  const { t, lang } = useI18n()
  const [matchCount, setMatchCount] = useState(null)
  const set = (field) => (e) => onChange({ ...value, [field]: e?.target ? e.target.value : e }, field)

  useEffect(() => {
    if (!showMatchPreview || !value.requiredBloodType || !value.centerId) return setMatchCount(null)
    let alive = true
    requestService
      .countMatchingDonors(value.requiredBloodType, value.centerId)
      .then((n) => alive && setMatchCount(n))
      .catch(() => alive && setMatchCount(null))
    return () => {
      alive = false
    }
  }, [showMatchPreview, value.requiredBloodType, value.centerId])

  return (
    <div className="space-y-4">
      <SelectField
        label={t('fields.requiredBloodType')}
        options={BLOOD_TYPES.map((b) => ({ value: b, label: ltr(b) }))}
        value={value.requiredBloodType}
        onChange={set('requiredBloodType')}
        error={errors.requiredBloodType}
      />
      <TextField
        label={t('fields.quantityUnits')}
        type="number"
        min={1}
        inputMode="numeric"
        value={value.quantity}
        onChange={set('quantity')}
        error={errors.quantity}
      />
      <ChoiceField
        label={t('fields.urgencyLevel')}
        columns={3}
        options={URGENCY_ORDER.filter((u) => URGENCY_LEVELS.includes(u)).map((u) => ({ value: u, label: t(`urgency.${u}`), ...URGENCY_STYLE[u] }))}
        value={value.urgencyLevel}
        onChange={set('urgencyLevel')}
        error={errors.urgencyLevel}
      />
      <SelectField
        label={`${t('fields.center')}:`}
        options={centers.map((c) => ({ value: String(c.centerId), label: `${loc(c, 'name', lang)} — ${t(`regions.${c.region}`)}` }))}
        value={String(value.centerId ?? '')}
        onChange={set('centerId')}
        error={errors.centerId}
      />
      {showMatchPreview && matchCount !== null && (
        <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800">
          <Users className="size-4 shrink-0" aria-hidden />
          {t('staff.create.matchPreview', { n: matchCount })}
        </p>
      )}
    </div>
  )
}
