import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, ClipboardList } from 'lucide-react'
import Button from '../../components/ui/Button'
import { Tabs } from '../../components/ui/Misc'
import { UrgencyBadge, RequestStatusBadge } from '../../components/ui/Badges'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { requestService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { REQUEST_STATUS } from '../../utils/constants'
import { loc } from '../../utils/localize'
import { formatDateTime, requestNo } from '../../utils/format'

/** Staff 4 – Blood requests management: tabs Active / Closed (UC-12, FR-22) */
export default function StaffRequestsPage() {
  const { t, lang } = useI18n()
  const navigate = useNavigate()
  const [tab, setTab] = useState(REQUEST_STATUS.ACTIVE)
  const { data, loading, error, reload } = useAsync(async () => {
    const [active, closed] = await Promise.all([
      requestService.listBankRequests(REQUEST_STATUS.ACTIVE),
      requestService.listBankRequests(REQUEST_STATUS.CLOSED),
    ])
    return { ACTIVE: active, CLOSED: closed }
  }, [])

  const list = data?.[tab] ?? []

  return (
    <div className="card mx-auto max-w-5xl px-6 py-8 sm:px-10">
      <div className="relative mb-5 text-center">
        <h1 className="text-[40px] font-extrabold leading-tight text-brand-600">{t('staff.requests.title')}</h1>
        <div className="mt-3 sm:absolute sm:end-0 sm:top-1 sm:mt-0">
          <Button icon={Plus} size="sm" to="/staff/requests/new">
            {t('staff.requests.new')}
          </Button>
        </div>
      </div>
      <div className="mb-8 flex justify-center">
        <Tabs
          className="w-full max-w-md [&>button]:py-3 [&>button]:text-base"
          value={tab}
          onChange={setTab}
          options={[
            { value: REQUEST_STATUS.ACTIVE, label: t('staff.requests.active'), count: data?.ACTIVE.length },
            { value: REQUEST_STATUS.CLOSED, label: t('staff.requests.closed'), count: data?.CLOSED.length },
          ]}
        />
      </div>
      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState icon={ClipboardList} title={t('staff.requests.empty')} />
      ) : (
        <div className="overflow-x-auto">
          {/* Figma "Staff_08 — Blood Requests List": number, blood type, quantity, priority, status */}
          <table className="w-full min-w-[560px] text-center text-lg">
            <thead>
              <tr className="text-base">
                <th className="px-3 pb-4 text-xl font-extrabold">{t('fields.requestNumber')}</th>
                <th className="px-3 pb-4 text-xl font-extrabold">{t('fields.bloodType')}</th>
                <th className="px-3 pb-4 text-xl font-extrabold">{t('fields.quantity')}</th>
                <th className="px-3 pb-4 text-xl font-extrabold">{t('fields.priority')}</th>
                <th className="px-3 pb-4 text-xl font-extrabold">{t('fields.status')}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr
                  key={r.requestId}
                  onClick={() => navigate(`/staff/requests/${r.requestId}`)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/staff/requests/${r.requestId}`)}
                  tabIndex={0}
                  title={`${loc(r.center, 'name', lang)} • ${formatDateTime(r.createdAt, lang)}`}
                  className="cursor-pointer rounded-xl hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                >
                  <td dir="ltr" className="px-3 py-4 font-extrabold">{requestNo(r.requestId)}</td>
                  <td dir="ltr" className="px-3 py-4 font-extrabold">{r.requiredBloodType}</td>
                  <td className="px-3 py-4 font-extrabold">{r.quantity}</td>
                  <td className="px-3 py-4"><UrgencyBadge level={r.urgencyLevel} size="lg" /></td>
                  <td className="px-3 py-4"><RequestStatusBadge status={r.status} size="lg" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
