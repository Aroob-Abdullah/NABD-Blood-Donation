import { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useI18n } from '../../i18n/I18nProvider'
import { loc } from '../../utils/localize'

/**
 * Map integration (FR-12). Uses OpenStreetMap tiles through Leaflet, so no API key is needed.
 * "Directions" buttons open Google Maps.
 */
const pinIcon = (active) =>
  L.divIcon({
    className: 'nabd-pin',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -36],
    html: `<svg viewBox="0 0 34 42" width="34" height="42" xmlns="http://www.w3.org/2000/svg">
      <path d="M17 1C8.2 1 1 8 1 16.7 1 28.5 17 41 17 41s16-12.5 16-24.3C33 8 25.8 1 17 1z" fill="${active ? '#7f1d2d' : '#c8102e'}" stroke="#fff" stroke-width="2"/>
      <path d="M17 8s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z" fill="#fff"/>
    </svg>`,
  })

function FitBounds({ centers, userLocation }) {
  const map = useMap()
  useEffect(() => {
    const points = centers.map((c) => [c.latitude, c.longitude])
    if (userLocation) points.push([userLocation.lat, userLocation.lng])
    if (points.length === 1) map.setView(points[0], 13)
    else if (points.length > 1) map.fitBounds(points, { padding: [40, 40], maxZoom: 13 })
  }, [centers, userLocation, map])
  return null
}

function FlyTo({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.flyTo([center.latitude, center.longitude], Math.max(map.getZoom(), 13), { duration: 0.6 })
  }, [center, map])
  return null
}

export default function CentersMap({ centers, selected, onSelect, userLocation, height = 380 }) {
  const { t, lang } = useI18n()
  const icons = useMemo(() => ({ normal: pinIcon(false), active: pinIcon(true) }), [])
  return (
    <div dir="ltr" className="overflow-hidden rounded-2xl border border-brand-100" style={{ height }}>
      <MapContainer center={[24.7136, 46.6753]} zoom={6} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds centers={centers} userLocation={userLocation} />
        <FlyTo center={selected} />
        {centers.map((c) => (
          <Marker
            key={c.centerId}
            position={[c.latitude, c.longitude]}
            icon={selected?.centerId === c.centerId ? icons.active : icons.normal}
            eventHandlers={{ click: () => onSelect?.(c) }}
          >
            <Popup>
              <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="font-sans">
                <strong>{loc(c, 'name', lang)}</strong>
                <br />
                <span>{loc(c, 'city', lang)}</span> • <span dir="ltr">{c.workingHours}</span>
              </div>
            </Popup>
          </Marker>
        ))}
        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={9}
            pathOptions={{ color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }}
          >
            <Popup>{t('donor.centers.yourLocation')}</Popup>
          </CircleMarker>
        )}
      </MapContainer>
    </div>
  )
}
