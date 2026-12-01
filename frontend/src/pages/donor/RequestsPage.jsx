import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Bell, X, Droplet } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import RequestCard from '../../components/donor/RequestCard'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { requestService } from '../../services'
import useAsync from '../../hooks/useAsync'

const normalize = (s) => String(s ?? '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه')

/**
 * Blood requests (FR-06, FR-08) — Figma "Blood Requests": the current requests published by blood banks.
 * Requests matching the donor's blood type come first, and the pink banner opens "Matching requests" (FR-07).
 * Acceptance testing asked for an easier request search, so there is a search box (center / city / blood bank).
 */
export default function RequestsPage() {
  const { t } = useI18n()
  const { user } = useAuth()
  const { data, loading, error, reload } = useAsync(() => requestService.listActiveRequests(), [])
  const [query, setQuery] = useState('')

  const matchingCount = (data ?? []).filter((r) => r.requiredBloodType === user.bloodType).length

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return (data ?? [])
      .filter((r) => {
        if (!q) return true
        const c = r.center
        return [c.nameAr, c.nameEn, c.cityAr, c.cityEn, c.bankNameAr, c.bankNameEn].some((v) => normalize(v).includes(q))
      })
      .sort((a, b) => (b.requiredBloodType === user.bloodType) - (a.requiredBloodType === user.bloodType))
  }, [data, query, user.bloodType])

  return (
    <div>
      <MobileHeader title={t('donor.requests.title')} backTo="/donor" />

      {matchingCount > 0 && (
        <Link
          to="/donor/matching"
          className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-100 px-4 py-3 text-sm font-extrabold text-brand-700"
        >
          <Bell className="size-4" aria-hidden />
          {t('donor.requests.matchAlert', { bloodType: user.bloodType })}
        </Link>
      )}

      {data?.length > 1 && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink/60" aria-hidden />
          <input
            className="field h-11 bg-gray-50 pe-10 ps-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('donor.requests.searchPlaceholder')}
            aria-label={t('common.search')}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink/50 hover:text-ink"
              aria-label={t('common.clear')}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      )}

      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState icon={Droplet} title={t('donor.requests.empty')} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Search} title={t('donor.requests.emptyFiltered')} />
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <RequestCard key={r.requestId} request={r} />
          ))}
        </div>
      )}
    </div>
  )
}
