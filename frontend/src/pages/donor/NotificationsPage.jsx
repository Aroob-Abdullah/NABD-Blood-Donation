import { useEffect } from 'react'
import { useOutletContext } from 'react-router-dom'
import { BellOff } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import NotificationItem from '../../components/donor/NotificationItem'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { notificationService } from '../../services'
import useAsync from '../../hooks/useAsync'

/** Donor 2 – Notifications: matching request, booking confirmation, cancellation, 24-hour reminder */
export default function NotificationsPage() {
  const { t } = useI18n()
  const { refreshUnread } = useOutletContext()
  const { data, loading, error, reload } = useAsync(() => notificationService.listMine(), [])

  // Opening the page marks everything as read (the list still shows which ones were new)
  useEffect(() => {
    if (!data?.some((n) => !n.isRead)) return
    notificationService.markAllRead().then(refreshUnread).catch(() => {})
  }, [data, refreshUnread])

  // New notifications arriving while the page is open
  useEffect(() => notificationService.subscribe(() => reload({ silent: true })), [reload])

  return (
    <div>
      <MobileHeader title={t('donor.notifications.title')} />
      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data.length === 0 ? (
        <EmptyState icon={BellOff} title={t('donor.notifications.empty')} />
      ) : (
        <div className="space-y-3">
          {data.map((n) => (
            <NotificationItem key={n.notificationId} notification={n} />
          ))}
        </div>
      )}
    </div>
  )
}
