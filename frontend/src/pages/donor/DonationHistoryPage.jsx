import { HeartPulse } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { historyService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'
import { formatDate } from '../../utils/format'

/** Figma "FR-17 — Donation History" (UC-08): only appointments staff marked as Completed */
export default function DonationHistoryPage() {
  const { t, lang } = useI18n()
  const { data, loading, error, reload } = useAsync(() => historyService.listMyDonations(), [])

  return (
    <div>
      <MobileHeader title={t('donor.history.title')} />
      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState icon={HeartPulse} title={t('donor.history.empty')} body={t('donor.history.note')} />
      ) : (
        <div className="px-2">
          <div className="rounded-2xl bg-brand-100 px-5 py-5">
            <p className="text-lg font-extrabold text-brand-800">{t('donor.history.banner')}</p>
            <p className="mt-0.5 text-sm font-bold text-ink/70">{t('donor.history.bannerCount', { n: data.length })}</p>
          </div>
          <h2 className="mb-3 mt-5 text-center text-[15px] font-extrabold text-brand-700">{t('donor.history.previous')}</h2>
          <div className="space-y-3">
            {data.map((r) => (
              <article key={r.donationId} className="rounded-2xl bg-white px-5 py-4 shadow-[0_1px_3px_rgba(16,24,40,0.06)]">
                <p className="text-[15px] font-extrabold text-ink">{loc(r.center, 'name', lang)}</p>
                <p className="mt-1.5 text-sm font-bold text-ink/60">{formatDate(r.donationDate, lang)}</p>
              </article>
            ))}
          </div>
          <p className="mt-5 text-center text-xs font-semibold text-ink/50">{t('donor.history.note')}</p>
        </div>
      )}
    </div>
  )
}
