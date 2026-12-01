import { useState } from 'react'
import { RefreshCw, AlertTriangle, Pencil } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import StockUpdateModal from '../../components/staff/StockUpdateModal'
import { ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { useToast } from '../../context/ToastContext'
import { stockService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { LOW_STOCK_THRESHOLD } from '../../utils/constants'
import { formatDateTime } from '../../utils/format'

/** Staff 2 – Blood stock (Figma "Staff_03 — Blood Stock"; UC-09 FR-18, UC-10 FR-19) */
export default function BloodStockPage() {
  const { t, lang } = useI18n()
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => stockService.listStock(), [])
  const [modal, setModal] = useState({ open: false, type: '' })

  if (loading) return <PageLoader />
  if (error) return <ErrorState error={error} onRetry={reload} />

  const total = data.reduce((sum, r) => sum + r.availableUnits, 0)
  const lastUpdated = data.map((r) => r.lastUpdated).filter(Boolean).sort().at(-1)

  return (
    <div>
      <PageHeader
        title={t('staff.stock.title')}
        subtitle={t('staff.stock.subtitle')}
        actions={
          <>
            <span className="rounded-full border border-gray-200 bg-white px-4 py-1.5 text-xs font-bold text-ink/80">
              {t('staff.stock.total', { n: total })}
            </span>
            <Button icon={RefreshCw} onClick={() => setModal({ open: true, type: '' })}>
              {t('staff.stock.update')}
            </Button>
          </>
        }
      />
      <div className="card px-6 py-4">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 text-base">
              <th className="py-3 text-start font-extrabold">{t('fields.bloodType')}</th>
              <th className="w-1/3 py-3 text-center font-extrabold">{t('fields.units')}</th>
              <th className="w-12 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((row) => {
              const low = row.availableUnits < LOW_STOCK_THRESHOLD
              return (
                <tr key={row.bloodType} className="group">
                  <td className="py-3 text-[15px] font-extrabold">
                    <span dir="ltr">{row.bloodType}</span>
                  </td>
                  <td className="py-3 text-center">
                    <span className={`text-[15px] font-extrabold ${low ? 'text-amber-700' : 'text-ink'}`}>{row.availableUnits}</span>
                    {low && (
                      <span className="ms-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-[11px] font-bold text-amber-800">
                        <AlertTriangle className="size-3" aria-hidden />
                        {t('staff.stock.low')}
                      </span>
                    )}
                  </td>
                  <td className="py-2 text-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setModal({ open: true, type: row.bloodType })}
                      aria-label={`${t('common.edit')} ${row.bloodType}`}
                      className="opacity-60 group-hover:opacity-100"
                    >
                      <Pencil className="size-4" />
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {lastUpdated && (
        <p className="mt-3 text-xs font-semibold text-ink/50">
          {t('fields.lastUpdated')}: {formatDateTime(lastUpdated, lang)}
        </p>
      )}

      <StockUpdateModal
        open={modal.open}
        initialType={modal.type}
        stock={data}
        onClose={() => setModal({ open: false, type: '' })}
        onSaved={() => {
          toast.success(t('staff.stock.updated'))
          setModal({ open: false, type: '' })
          reload({ silent: true })
        }}
      />
    </div>
  )
}
