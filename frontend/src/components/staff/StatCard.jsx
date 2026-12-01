import { Link } from 'react-router-dom'
import { formatNumber } from '../../utils/format'
import { useI18n } from '../../i18n/I18nProvider'

export default function StatCard({ to, icon: Icon, label, value, sub, subTone = 'muted' }) {
  const { lang } = useI18n()
  const subCls = subTone === 'alert' ? 'text-brand-700 bg-brand-50' : subTone === 'warn' ? 'text-amber-700 bg-amber-50' : 'text-ink/50 bg-gray-50'
  return (
    <Link to={to} className="card group flex items-start justify-between gap-3 p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink/60">{label}</p>
        <p className="mt-1 text-3xl font-bold text-ink">{value === undefined ? '—' : formatNumber(value, lang)}</p>
        {sub && <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${subCls}`}>{sub}</span>}
      </div>
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
        <Icon className="size-6" aria-hidden />
      </div>
    </Link>
  )
}
