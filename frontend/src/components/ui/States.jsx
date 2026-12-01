import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react'
import Button from './Button'
import { useI18n } from '../../i18n/I18nProvider'

export function PageLoader() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink/50" role="status">
      <Loader2 className="size-7 animate-spin text-brand-500" aria-hidden />
      <span className="text-sm">{t('common.loading')}</span>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, body, action, large = false }) {
  return (
    <div className={`flex flex-col items-center px-6 text-center ${large ? 'min-h-[65vh] justify-center py-8' : 'py-12'}`}>
      {Icon && (
        <div className={`mb-6 flex items-center justify-center rounded-full bg-brand-100 text-brand-600 ${large ? 'size-36' : 'size-32'}`}>
          <Icon className={large ? 'size-16' : 'size-14'} strokeWidth={2.2} aria-hidden />
        </div>
      )}
      <p className={`font-extrabold text-brand-600 ${large ? 'text-2xl' : 'text-xl'}`}>{title}</p>
      {body && <p className={`mt-2 max-w-60 font-bold leading-relaxed text-ink ${large ? 'text-lg' : 'text-[15px]'}`}>{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  const { t } = useI18n()
  const code = error?.code
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center" role="alert">
      <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <AlertTriangle className="size-7" aria-hidden />
      </div>
      <p className="font-bold">{t('errors.loadFailed')}</p>
      {code && <p className="mt-1 text-sm text-ink/60">{t(`errors.${code}`)}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" icon={RefreshCw} className="mt-4" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  )
}

export function InlineAlert({ tone = 'brand', icon: Icon, children }) {
  const tones = {
    brand: 'border-brand-200 bg-brand-100 text-brand-700 font-bold',
    info: 'border-sky-200 bg-sky-50 text-sky-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
  }
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${tones[tone]}`} role="note">
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />}
      <div className="flex-1 leading-relaxed">{children}</div>
    </div>
  )
}
