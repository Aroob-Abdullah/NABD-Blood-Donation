import { useEffect, useState } from 'react'
import { Search, LocateFixed, Hospital } from 'lucide-react'
import { MobileHeader } from '../../components/ui/PageHeader'
import CenterCard from '../../components/donor/CenterCard'
import CentersMap from '../../components/donor/CentersMap'
import { Tabs } from '../../components/ui/Misc'
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States'
import { useI18n } from '../../i18n/I18nProvider'
import { centerService } from '../../services'
import useAsync from '../../hooks/useAsync'
import { loc } from '../../utils/localize'

/** Donor 4 — Donation centers & map (Figma "Donor_10"; UC-06: FR-10, FR-11, FR-12) */
export default function CentersPage() {
  const { t, lang } = useI18n()
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [view, setView] = useState('map')
  const [selected, setSelected] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [locating, setLocating] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query), 250)
    return () => clearTimeout(id)
  }, [query])

  const { data: centers, loading, error, reload } = useAsync(() => centerService.searchCenters(debounced), [debounced])

  useEffect(() => {
    if (!centers?.length) return setSelected(null)
    setSelected((s) => centers.find((c) => c.centerId === s?.centerId) ?? centers[0])
  }, [centers])

  const locate = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: false, timeout: 8000 },
    )
  }

  return (
    <div>
      <MobileHeader title={t('donor.centers.title')} backTo="/donor" logo />
      <div className="mb-3 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink" aria-hidden />
          <input
            className="field h-11 bg-gray-50 ps-10"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('donor.centers.searchPlaceholder')}
            aria-label={t('common.search')}
          />
        </div>
        <Tabs
          className="flex w-full"
          value={view}
          onChange={setView}
          options={[
            { value: 'list', label: t('donor.centers.list') },
            { value: 'map', label: t('donor.centers.map') },
          ]}
        />
      </div>

      {loading && !centers ? (
        <PageLoader />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : centers.length === 0 ? (
        <EmptyState icon={Hospital} title={t('donor.centers.noResults')} />
      ) : view === 'map' ? (
        <div className="space-y-3">
          <div className="relative">
            <CentersMap centers={centers} selected={selected} onSelect={setSelected} userLocation={userLocation} height={300} />
            <button
              onClick={locate}
              className="absolute bottom-3 end-3 z-[500] flex size-10 items-center justify-center rounded-full bg-white text-ink shadow-md hover:text-brand-600"
              title={t('donor.centers.locate')}
              aria-label={t('donor.centers.locate')}
            >
              <LocateFixed className={`size-5 ${locating ? 'animate-pulse text-brand-600' : ''}`} />
            </button>
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {centers.map((c) => (
              <button
                key={c.centerId}
                onClick={() => setSelected(c)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  selected?.centerId === c.centerId ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200 bg-white text-ink'
                }`}
              >
                {loc(c, 'name', lang)}
              </button>
            ))}
          </div>
          {selected && <CenterCard center={selected} />}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-bold text-ink/50">{t('donor.centers.count', { n: centers.length })}</p>
          {centers.map((c) => (
            <CenterCard key={c.centerId} center={c} />
          ))}
        </div>
      )}
    </div>
  )
}
