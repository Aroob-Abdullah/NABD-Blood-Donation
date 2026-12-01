import { useI18n } from '../../i18n/I18nProvider'

export function Logo({ className = 'h-12' }) {
  const { t } = useI18n()
  return <img src="/logo.png" alt={t('common.appName')} className={`w-auto object-contain ${className}`} />
}

/** AR / EN switch (NFR-02) */
export function LanguageSwitch({ tone = 'light', className = '' }) {
  const { t, toggleLang } = useI18n()
  const cls =
    tone === 'dark'
      ? 'border-white/30 text-white hover:bg-white/10'
      : 'border-gray-300 bg-white text-ink hover:bg-gray-50'
  return (
    <button
      onClick={toggleLang}
      className={`inline-flex h-7 min-w-11 items-center justify-center gap-1 rounded-full border px-3 text-xs font-extrabold transition ${cls} ${className}`}
      aria-label={`${t('common.language')}: ${t('common.switchToLabel')}`}
      title={t('common.switchToLabel')}
    >
      {t('common.switchTo')}
    </button>
  )
}

/** Segmented control / tabs */
export function Tabs({ value, onChange, options, className = '' }) {
  return (
    <div className={`inline-flex rounded-xl bg-gray-100 p-1 ${className}`} role="tablist">
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-5 py-2 text-sm font-bold transition ${
              active ? 'btn-primary text-white' : 'text-ink/80 hover:bg-white'
            }`}
          >
            {o.icon && <o.icon className="size-4" aria-hidden />}
            {o.label}
            {o.count !== undefined && (
              <span className="text-xs">({o.count})</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Label / value row used in details cards */
export function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      {Icon && (
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon className="size-4" aria-hidden />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-ink/50">{label}</p>
        <div className="mt-0.5 text-sm font-semibold text-ink">{children}</div>
      </div>
    </div>
  )
}

/** "label: value" row used in the Figma request cards and details */
export function KVRow({ icon: Icon, label, children, valueClass = '' }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[15px] font-bold text-ink">
        {Icon && <Icon className="size-[18px] text-ink" strokeWidth={2.2} aria-hidden />}
        {label}:
      </span>
      <span className={`text-end text-[15px] font-extrabold text-ink ${valueClass}`}>{children}</span>
    </div>
  )
}
