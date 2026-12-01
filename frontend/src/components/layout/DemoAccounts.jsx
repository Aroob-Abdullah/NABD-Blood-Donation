import { KeyRound } from 'lucide-react'
import { IS_MOCK } from '../../services'
import { useI18n } from '../../i18n/I18nProvider'

/** Mock mode helper: click an account to fill the login form. */
export default function DemoAccounts({ accounts, onPick }) {
  const { t } = useI18n()
  if (!IS_MOCK) return null
  return (
    <div className="mt-6 rounded-xl border border-dashed border-brand-200 bg-brand-50/50 p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-brand-700">
        <KeyRound className="size-3.5" aria-hidden />
        {t('auth.demoAccounts')}
      </p>
      <div className="space-y-1.5">
        {accounts.map((a) => (
          <button
            key={a.email}
            type="button"
            onClick={() => onPick(a)}
            className="flex w-full items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-start text-xs hover:ring-1 hover:ring-brand-200"
          >
            <span className="font-medium text-ink/80">{a.label}</span>
            <span dir="ltr" className="font-mono text-ink/50">
              {a.email} / {a.password}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
