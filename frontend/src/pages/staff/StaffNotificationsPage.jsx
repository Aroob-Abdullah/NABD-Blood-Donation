import { useMemo, useState } from 'react'
import { BellOff } from 'lucide-react'
import { Tabs } from '../../components/ui/Misc'
import { DeliveryBadge } from '../../components/ui/Badges'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { notificationService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { formatDateTime, requestNo } from '../../utils/format'

/** Staff 6 – Notification delivery status (UC-17, FR-26) */
export default function StaffNotificationsPage() {
  const { t, lang } = useI18n()
  const { data, loading, error, reload } = useAsync(() => notificationService.listBankNotifications(), [])
  const [filter, setFilter] = useState('ALL')

  const counts = useMemo(() => {
    const list = data ?? []
    return {
      ALL: list.length,
      DELIVERED: list.filter((n) => n.deliveryStatus === 'DELIVERED').length,
      FAILED: list.filter((n) => n.deliveryStatus === 'FAILED').length,
    }
  }, [data])

  const list = (data ?? []).filter((n) => filter === 'ALL' || n.deliveryStatus === filter)

  return (
    <div>
      {/* Figma "Staff_13 — Notification Management (Delivery Status)" */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[36px] font-extrabold leading-tight text-brand-600">{t('staff.notifications.title')}</h1>
          <p className="mt-0.5 text-xs font-semibold text-ink/50">{t('staff.notifications.subtitle')}</p>
        </div>
        <Tabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'ALL', label: t('common.all'), count: counts.ALL },
            { value: 'DELIVERED', label: t('deliveryStatus.DELIVERED'), count: counts.DELIVERED },
            { value: 'FAILED', label: t('deliveryStatus.FAILED'), count: counts.FAILED },
          ]}
        />
      </div>
      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon={BellOff} title={t('staff.notifications.empty')} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-base">
            <thead className="bg-gray-50 text-base text-ink">
              <tr className="[&>th]:px-5 [&>th]:py-4 [&>th]:text-start [&>th]:font-extrabold">
                <th className="w-12">#</th>
                <th>{t('fields.donorName')}</th>
                <th>{t('fields.notificationType')}</th>
                <th>{t('fields.sentAt')}</th>
                <th>{t('fields.deliveryStatus')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {list.map((n, i) => (
                <tr key={n.notificationId} className="[&>td]:px-5 [&>td]:py-5">
                  <td className="font-extrabold">{i + 1}</td>
                  <td className="font-extrabold">{n.donorName}</td>
                  <td className="font-semibold text-ink/80">
                    {t(`notificationType.${n.type}`)}
                    {n.requestId && (
                      <span dir="ltr" className="ms-1.5 text-xs text-ink/40">
                        {requestNo(n.requestId)}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap font-semibold text-ink/80" title={formatDateTime(n.sentAt, lang)}>
                    {formatDateTime(n.sentAt, lang)}
                  </td>
                  <td><DeliveryBadge status={n.deliveryStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
