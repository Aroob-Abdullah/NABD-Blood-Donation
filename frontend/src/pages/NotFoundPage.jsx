import { SearchX } from 'lucide-react'
import AuthLayout from '../components/layout/AuthLayout'
import Button from '../components/ui/Button'
import { useI18n } from '../i18n/I18nProvider'

export default function NotFoundPage() {
  const { t } = useI18n()
  return (
    <AuthLayout>
      <div className="flex flex-col items-center py-4 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-500">
          <SearchX className="size-8" aria-hidden />
        </div>
        <h1 className="text-xl font-bold">404 — {t('common.notFoundTitle')}</h1>
        <Button to="/" className="mt-6">
          {t('common.goHome')}
        </Button>
      </div>
    </AuthLayout>
  )
}
