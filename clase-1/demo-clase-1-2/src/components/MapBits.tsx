import L from 'leaflet'
import { Circle, Marker, TileLayer } from 'react-leaflet'
import { MAP, RESTAURANT } from '../config'

const kitchenIcon = L.divIcon({
  className: 'kitchen-marker',
  html: '<span>🥡</span>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
})

/** Base layers shared by every map: OSM tiles, the kitchen and its delivery radius. */
export function BaseLayers({ showZone = true }: { showZone?: boolean }) {
  const center: [number, number] = [RESTAURANT.location.lat, RESTAURANT.location.lng]
  return (
    <>
      <TileLayer url={MAP.tileUrl} attribution={MAP.attribution} maxZoom={19} />
      {showZone && (
        <Circle
          center={center}
          radius={RESTAURANT.deliveryRadiusKm * 1000}
          pathOptions={{ color: '#c8102e', weight: 1.5, fillOpacity: 0.04, dashArray: '6 6' }}
          interactive={false}
        />
      )}
      <Marker position={center} icon={kitchenIcon} interactive={false} />
    </>
  )
}

/** The fixed pin drawn over the map centre (the map moves, the pin does not). */
export function CenterPin({ lifted = false }: { lifted?: boolean }) {
  return (
    <div className={`center-pin${lifted ? ' lifted' : ''}`} aria-hidden="true">
      <svg width="40" height="52" viewBox="0 0 40 52">
        <path
          d="M20 51s17-17.2 17-30A17 17 0 0 0 3 21c0 12.8 17 30 17 30z"
          fill="#c8102e"
          stroke="#fff"
          strokeWidth="2.5"
        />
        <circle cx="20" cy="20" r="6.5" fill="#fff" />
      </svg>
      <span className="center-pin-shadow" />
    </div>
  )
}
