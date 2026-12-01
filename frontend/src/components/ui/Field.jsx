import { useId, useState } from 'react'
import { Eye, SquareDot, ChevronDown, Lock } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'

function Wrapper({ id, label, error, hint, children, required }) {
  const { t } = useI18n()
  return (
    <div>
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
          {required && <span className="sr-only"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-semibold text-brand-600" role="alert">
          {t(error)}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink/50">{hint}</p>
      ) : null}
    </div>
  )
}

/**
 * Text input. As in the Figma screens, the icon sits at the end of the field
 * (left side in Arabic). Without `label`, the placeholder is the visible label (aria-label is set).
 */
export function TextField({ label, error, hint, icon: Icon, type = 'text', required, className = '', passwordIcon = 'dot', ...props }) {
  const id = useId()
  const { t } = useI18n()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} required={required}>
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          aria-label={label ? undefined : props.placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`field ${Icon || isPassword ? 'pe-11' : ''} ${error ? 'field-error' : ''} ${className}`}
          {...props}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink hover:text-brand-600"
            aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
            title={show ? t('auth.hidePassword') : t('auth.showPassword')}
          >
            {/* Figma: square-dot icon on Register, lock icon on the login screens; it also toggles visibility */}
            {show ? (
              <Eye className="size-[18px]" />
            ) : passwordIcon === 'lock' ? (
              <Lock className="size-[18px]" />
            ) : (
              <SquareDot className="size-4" strokeWidth={2.4} />
            )}
          </button>
        ) : (
          Icon && <Icon className="pointer-events-none absolute end-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink" aria-hidden />
        )}
      </div>
    </Wrapper>
  )
}

/** options: [{ value, label }]. Icon next to the text, chevron at the end (as in Figma). */
export function SelectField({ label, error, hint, icon: Icon, options = [], placeholder, required, className = '', ...props }) {
  const id = useId()
  const { t } = useI18n()
  return (
    <Wrapper id={id} label={label} error={error} hint={hint} required={required}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink" aria-hidden />}
        <select
          id={id}
          aria-label={label ? undefined : placeholder}
          aria-invalid={Boolean(error)}
          className={`field appearance-none pe-10 ${Icon ? 'ps-10' : ''} ${error ? 'field-error' : ''} ${className}`}
          {...props}
        >
          <option value="">{placeholder ?? t('fields.choose')}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink" aria-hidden />
      </div>
    </Wrapper>
  )
}

/** Row of pill buttons (urgency picker) */
export function ChoiceField({ label, error, options, value, onChange, required, columns = 4 }) {
  const id = useId()
  return (
    <Wrapper id={id} label={label} error={error} required={required}>
      <div
        role="radiogroup"
        aria-labelledby={id}
        className="grid gap-2.5"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {options.map((o) => {
          const active = value === o.value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={`h-12 rounded-xl border-[1.5px] text-[15px] font-extrabold transition ${
                active
                  ? o.activeClass ?? 'border-brand-600 bg-brand-600 text-white'
                  : `${o.idleClass ?? 'border-gray-200 bg-white text-ink/80'} ${error ? 'border-brand-300' : ''} hover:brightness-95`
              }`}
            >
              <bdi>{o.label}</bdi>
            </button>
          )
        })}
      </div>
    </Wrapper>
  )
}

/** Radio buttons in a row (stock operation) */
export function RadioRow({ label, options, value, onChange, name }) {
  const id = useId()
  return (
    <fieldset>
      <legend id={id} className="field-label">
        {label}
      </legend>
      <div className="flex flex-wrap gap-6">
        {options.map((o) => (
          <label key={o.value} className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="size-4 accent-brand-600"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
