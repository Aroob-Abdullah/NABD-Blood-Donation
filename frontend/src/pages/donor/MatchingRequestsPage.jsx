import { Search, RefreshCw, Bell } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import RequestCard from '../../components/donor/RequestCard'
import Button from '../../components/ui/Button'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { requestService } from '../../services'
import useAsync from '../../hooks/useAsync'

/**
 * Matching requests (UC-05, FR-07, ITC-05): only active requests whose required blood type
 * is exactly the donor's. Empty state = Figma "No Matching Requests".
 */
export default function MatchingRequestsPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { data, loading, error, reload } = useAsync(() => requestService.listMatchingRequests(), [])

  return (
    <div>
      <MobileHeader title={t('donor.matching.title')} backTo="/donor" />
      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState
          large
          icon={Search}
          title={t('donor.matching.emptyTitle')}
          body={t('donor.matching.emptyBody')}
          action={
            <Button variant="outline" icon={RefreshCw} onClick={() => reload()} className="min-w-28">
              {t('common.refresh')}
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-100 px-4 py-3 text-sm font-extrabold text-brand-700">
            <Bell className="size-4" aria-hidden />
            {t('donor.requests.matchAlert', { bloodType: user.bloodType })}
          </div>
          {data.map((r) => (
            <RequestCard key={r.requestId} request={r} />
          ))}
        </div>
      )}
    </div>
  )
}
