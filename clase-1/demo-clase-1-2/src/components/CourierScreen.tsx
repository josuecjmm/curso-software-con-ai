import { toDropoffPayload } from '../lib/deliveryPayload'
import { BUILDING_TYPES, DROPOFF_OPTIONS, cityLine, displayLabel, streetLine, unitLine } from '../lib/format'
import { checkDeliveryZone, formatDistance } from '../lib/geo'
import type { SavedAddress } from '../types'
import { Icon } from './Icon'
import { MapPreview } from './MapPreview'
import { TopBar } from './TopBar'

/** What the rider sees once they pick up the order: the reason we collect each field. */
export function CourierScreen({ address: a, onBack }: { address: SavedAddress; onBack: () => void }) {
  const zone = checkDeliveryZone(a.pin)
  const unit = unitLine(a)
  const dest = `${a.pin.lat.toFixed(6)},${a.pin.lng.toFixed(6)}`
  const googleUrl = `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=bicycling`
  const osmUrl = `https://www.openstreetmap.org/?mlat=${a.pin.lat}&mlon=${a.pin.lng}#map=19/${a.pin.lat}/${a.pin.lng}`

  return (
    <div className="screen">
      <TopBar title="Courier view" onBack={onBack} />
      <main className="screen-body">
        <p className="muted small">
          This is what the rider sees after picking up the order from the kitchen. Every field you saved ends up here.
        </p>

        <div className="courier-card">
          <p className="courier-kicker">
            Drop-off · {formatDistance(zone.distanceMeters)} from kitchen
          </p>
          <p className="courier-street">{streetLine(a.postal)}</p>
          <p className="muted">{cityLine(a.postal)}</p>
          {unit && <p className="courier-unit">{unit}</p>}
          <p className="chips">
            <span className="chip">
              {BUILDING_TYPES[a.buildingType].icon} {BUILDING_TYPES[a.buildingType].text}
            </span>
            <span className="chip">{displayLabel(a)}</span>
          </p>

          <div className="courier-dropoff">
            <Icon name="bike" /> {DROPOFF_OPTIONS[a.dropoff].courierText}
          </div>
          {a.instructions && (
            <blockquote className="courier-note">
              <span className="muted small">Customer note</span>
              {a.instructions}
            </blockquote>
          )}
        </div>

        <MapPreview pin={a.pin} />

        <div className="row">
          <a className="btn btn-primary grow" href={googleUrl} target="_blank" rel="noreferrer">
            <Icon name="nav" /> Navigate
          </a>
          <a className="btn btn-ghost grow" href={osmUrl} target="_blank" rel="noreferrer">
            Open in OSM
          </a>
        </div>

        <details className="dev-details">
          <summary>Delivery API payload (Uber Direct-style)</summary>
          <pre>{JSON.stringify(toDropoffPayload(a), null, 2)}</pre>
        </details>
        <details className="dev-details">
          <summary>Stored record (localStorage)</summary>
          <pre>{JSON.stringify(a, null, 2)}</pre>
        </details>
      </main>
    </div>
  )
}
