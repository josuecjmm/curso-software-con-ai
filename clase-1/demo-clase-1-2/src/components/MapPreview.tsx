import { MapContainer } from 'react-leaflet'
import type { LatLng } from '../types'
import { BaseLayers, CenterPin } from './MapBits'
import { Icon } from './Icon'

/** Small non-interactive map that shows where the pin is. */
export function MapPreview({ pin, onEdit }: { pin: LatLng; onEdit?: () => void }) {
  return (
    <div className="map-preview">
      <MapContainer
        // Remount when the pin changes: simplest way to recenter a static map.
        key={`${pin.lat},${pin.lng}`}
        center={[pin.lat, pin.lng]}
        zoom={17}
        dragging={false}
        zoomControl={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
        keyboard={false}
        boxZoom={false}
        className="map-fill"
      >
        <BaseLayers showZone={false} />
      </MapContainer>
      <CenterPin />
      {onEdit && (
        <button type="button" className="map-preview-edit" onClick={onEdit}>
          <Icon name="edit" size={16} /> Edit pin
        </button>
      )}
    </div>
  )
}
