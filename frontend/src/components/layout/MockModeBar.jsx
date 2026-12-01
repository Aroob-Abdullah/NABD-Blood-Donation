import { useState } from 'react'
import { FlaskConical, RotateCcw } from 'lucide-react'
import { IS_MOCK, authService } from '../../services'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'

/** Small footer shown only in mock mode, with a button to restore the demo data. */
export default function MockModeBar() {
  const { t } = useI18n()
  const toast = useToast()
  const { setUser } = useAuth()
  const [busy, setBusy] = useState(false)
  if (!IS_MOCK) return null

  const reset = async () => {
    setBusy(true)
    await authService.resetDemoData()
    setUser(null)
    setBusy(false)
    toast.info(t('common.resetDemoDone'))
  }

  return (
    <div className="relative flex items-center justify-center gap-3 px-4 py-3 text-xs text-ink/50">
      <span className="inline-flex items-center gap-1.5">
        <FlaskConical className="size-3.5" aria-hidden />
        {t('common.mockMode')}
      </span>
      <span aria-hidden>•</span>
      <button onClick={reset} disabled={busy} className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline">
        <RotateCcw className={`size-3.5 ${busy ? 'animate-spin' : ''}`} aria-hidden />
        {t('common.resetDemo')}
      </button>
    </div>
  )
}
