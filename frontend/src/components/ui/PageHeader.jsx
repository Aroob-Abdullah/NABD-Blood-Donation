import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { Logo } from './Misc'

function BackButton({ backTo }) {
  const navigate = useNavigate()
  const { t, isRTL } = useI18n()
  const BackIcon = isRTL ? ChevronRight : ChevronLeft
  return (
    <button
      onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
      className="rounded-xl p-1.5 text-ink hover:bg-black/5"
      aria-label={t('common.back')}
    >
      <BackIcon className="size-6" strokeWidth={2.5} />
    </button>
  )
}

/**
 * Donor screens (Figma): back arrow at the start, red title in the middle,
 * optional small logo above the title and an optional action at the end.
 */
export function MobileHeader({ title, back = true, backTo, action, logo = false }) {
  return (
    <header className="sticky top-0 z-[900] -mx-4 mb-4 border-b border-gray-100 bg-white/95 px-3 py-2.5 backdrop-blur">
      <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
        <div>{back && <BackButton backTo={backTo} />}</div>
        <div className="text-center">
          {logo && <Logo className="mx-auto mb-0.5 h-7" />}
          <h1 className="text-xl font-extrabold text-brand-600">{title}</h1>
        </div>
        <div className="flex justify-end">{action}</div>
      </div>
    </header>
  )
}

/** Staff screens: big red title + gray subtitle, actions at the end. */
export default function PageHeader({ title, subtitle, back = false, backTo, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2">
        {back && (
          <div className="-ms-1.5 mt-0.5">
            <BackButton backTo={backTo} />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold text-brand-600 sm:text-[28px]">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-ink/55">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
