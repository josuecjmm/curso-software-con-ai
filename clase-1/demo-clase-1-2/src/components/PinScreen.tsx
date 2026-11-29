import { useCallback, useEffect, useRef, useState } from 'react'
import type { Map as LeafletMap } from 'leaflet'
import { MapContainer, useMapEvents } from 'react-leaflet'
import { MAP, RULES } from '../config'
import { checkDeliveryZone, distanceMeters, formatDistance, getCurrentPosition } from '../lib/geo'
import { isAbortError, reverseGeocode } from '../lib/geocoder'
import { cityLine, streetLine } from '../lib/format'
import type { AddressDraft, LatLng } from '../types'
import { BaseLayers, CenterPin } from './MapBits'
import { Icon } from './Icon'
import { TopBar } from './TopBar'

/**
 * refine: the address text is fixed (picked from search); the pin only marks the exact entrance.
 * follow: the pin drives the address (GPS, "set on map", or a street without number).
 */
export type PinMode = 'refine' | 'follow'

interface Props {
  draft: AddressDraft
  mode: PinMode
  accuracy?: number
  onBack: () => void
  onConfirm: (draft: AddressDraft) => void
}

type Lookup = 'idle' | 'loading' | 'error' | 'empty'

export function PinScreen({ draft, mode: initialMode, accuracy: initialAccuracy, onBack, onConfirm }: Props) {
  const [map, setMap] = useState<LeafletMap | null>(null)
  const [pin, setPin] = useState<LatLng>(draft.pin)
  const [postal, setPostal] = useState(draft.postal)
  const [geocodedPoint, setGeocodedPoint] = useState(draft.geocodedPoint)
  const [mode, setMode] = useState<PinMode>(initialMode)
  // GPS / "set on map" arrive without an address: look it up once on open.
  const needsInitialLookup = initialMode === 'follow' && !draft.postal.street
  const [lookup, setLookup] = useState<Lookup>(needsInitialLookup ? 'loading' : 'idle')
  const [moving, setMoving] = useState(false)
  const [accuracy, setAccuracy] = useState(initialAccuracy)
  const [gpsError, setGpsError] = useState('')
  const ctrlRef = useRef<AbortController | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  /** Reverse-geocode a point. Any previous in-flight lookup is cancelled. */
  const fetchAddress = useCallback((point: LatLng) => {
    ctrlRef.current?.abort()
    const ctrl = new AbortController()
    ctrlRef.current = ctrl
    reverseGeocode(point, ctrl.signal)
      .then((r) => {
        if (!r) return setLookup('empty')
        setPostal(r.postal)
        setGeocodedPoint(r.point)
        setLookup('idle')
      })
      .catch((err: unknown) => {
        if (!isAbortError(err)) setLookup('error')
      })
  }, [])

  const runLookup = (point: LatLng) => {
    setLookup('loading')
    fetchAddress(point)
  }

  useEffect(() => {
    if (needsInitialLookup) fetchAddress(draft.pin)
    return () => {
      ctrlRef.current?.abort()
      window.clearTimeout(timerRef.current)
    }
  }, [needsInitialLookup, draft.pin, fetchAddress])

  const handleMoveEnd = (center: LatLng) => {
    setMoving(false)
    if (distanceMeters(center, pin) < 1) return // zoom only, same spot
    setPin(center)
    if (mode === 'follow') {
      // Reverse-geocode only after the user stops moving: one request per gesture, not per frame.
      setLookup('loading') // blocks "Confirm" until the new address arrives
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => fetchAddress(center), 300)
    }
  }

  const locate = async () => {
    setGpsError('')
    try {
      const fix = await getCurrentPosition()
      setAccuracy(fix.accuracyMeters)
      map?.flyTo([fix.point.lat, fix.point.lng], MAP.pinZoom, { duration: 0.6 })
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'Could not get your location.')
    }
  }

  const useAddressAtPin = () => {
    setMode('follow')
    runLookup(pin)
  }

  const zone = checkDeliveryZone(pin)
  const drift = mode === 'refine' && geocodedPoint ? distanceMeters(pin, geocodedPoint) : 0
  const line = streetLine(postal)

  return (
    <div className="screen screen-map">
      <TopBar title="Confirm the exact spot" onBack={onBack} />

      <div className="pin-map-wrap">
        <MapContainer
          ref={setMap}
          center={[draft.pin.lat, draft.pin.lng]}
          zoom={MAP.pinZoom}
          zoomControl={false}
          // Zoom around the centre so the pin never slides off the chosen spot.
          scrollWheelZoom="center"
          touchZoom="center"
          doubleClickZoom="center"
          className="map-fill"
        >
          <BaseLayers />
          <MapEvents onMoveStart={() => setMoving(true)} onMoveEnd={handleMoveEnd} />
        </MapContainer>
        <CenterPin lifted={moving} />

        <div className="pin-address-card" aria-live="polite">
          {mode === 'follow' && lookup === 'loading' ? (
            <p className="muted">Finding the address…</p>
          ) : (
            <>
              <p className="pin-address-line">
                {line || (lookup === 'error' ? 'Address service unavailable' : 'Unnamed location')}
              </p>
              <p className="muted small">
                {cityLine(postal) ||
                  (lookup === 'error' ? 'You can type the address in the next step.' : 'Move the map to your building')}
              </p>
            </>
          )}
        </div>

        <button type="button" className="locate-btn" onClick={locate} aria-label="Center on my location">
          <Icon name="locate" size={22} />
        </button>
      </div>

      <div className="pin-panel">
        <p className="pin-hint">
          <Icon name="pin" size={18} />
          <span>
            Move the map so the pin sits on your <strong>entrance</strong>.
          </span>
        </p>

        {accuracy !== undefined && accuracy > RULES.gpsAccuracyWarnMeters && (
          <p className="notice notice-warn">
            Your GPS location is approximate (±{formatDistance(accuracy)}). Check the pin is on your building.
          </p>
        )}
        {gpsError && <p className="notice notice-warn">{gpsError}</p>}
        {drift > RULES.pinDriftWarnMeters && (
          <div className="notice notice-warn">
            The pin is {formatDistance(drift)} from {line}. The courier will go to the pin.
            <button type="button" className="link-btn" onClick={useAddressAtPin}>
              Use the address at the pin instead
            </button>
          </div>
        )}
        {!zone.inZone && (
          <p className="notice notice-warn">
            Outside the delivery area ({formatDistance(zone.distanceMeters)} from the kitchen).
          </p>
        )}

        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={moving || lookup === 'loading'}
          onClick={() => onConfirm({ ...draft, pin, postal, geocodedPoint })}
        >
          <Icon name="check" /> Confirm location
        </button>
      </div>
    </div>
  )
}

function MapEvents({ onMoveStart, onMoveEnd }: { onMoveStart: () => void; onMoveEnd: (c: LatLng) => void }) {
  const map = useMapEvents({
    movestart: onMoveStart,
    moveend: () => {
      const c = map.getCenter()
      onMoveEnd({ lat: c.lat, lng: c.lng })
    },
  })
  return null
}
