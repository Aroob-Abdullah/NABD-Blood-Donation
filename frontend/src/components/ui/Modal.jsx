import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import Button from './Button'
import { useI18n } from '../../i18n/I18nProvider'

export default function Modal({ open, onClose, title, subtitle, centered = false, icon: Icon, iconTone = 'brand', children, footer, size = 'md' }) {
  const titleId = useId()
  const panelRef = useRef(null)
  const { t } = useI18n()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  const width = size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-2xl' : 'max-w-lg'
  const tones = {
    brand: 'text-brand-600',
    success: 'text-green-600',
    warning: 'bg-amber-50 text-amber-600',
  }

  return createPortal(
    <div className="fixed inset-0 z-[1500] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`page-enter relative max-h-[92vh] w-full ${width} overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl outline-none`}
      >
        <button
          onClick={onClose}
          className="absolute end-3 top-3 rounded-lg p-1.5 text-ink/40 hover:bg-black/5 hover:text-ink/70"
          aria-label={t('common.close')}
        >
          <X className="size-5" />
        </button>
        {Icon && (
          <div className={`mx-auto mb-3 flex size-16 items-center justify-center ${tones[iconTone]}`}>
            <Icon className="size-14" strokeWidth={1.6} aria-hidden />
          </div>
        )}
        {title && (
          <h2
            id={titleId}
            className={`text-xl font-extrabold ${iconTone === 'success' ? 'text-green-700' : 'text-brand-600'} ${Icon || centered ? 'px-6 text-center' : 'pe-8'} ${subtitle ? 'mb-1' : 'mb-3'} ${centered ? 'text-2xl' : ''}`}
          >
            {title}
          </h2>
        )}
        {subtitle && <p className={`mb-5 text-xs font-semibold text-ink/50 ${Icon || centered ? 'text-center' : ''}`}>{subtitle}</p>}
        {children}
        {footer && <div className="mt-6 flex gap-3 [&>*]:flex-1">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, body, confirmLabel, cancelLabel, loading, icon }) {
  const { t } = useI18n()
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      icon={icon}
      size="sm"
      footer={
        <>
          <Button onClick={onConfirm} loading={loading}>
            {confirmLabel ?? t('common.confirm')}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel ?? t('common.cancel')}
          </Button>
        </>
      }
    >
      <p className={`text-sm font-semibold leading-relaxed text-ink ${icon ? 'text-center' : ''}`}>{body}</p>
    </Modal>
  )
}
