import type { SavedAddress } from '../types'
import { DROPOFF_OPTIONS, displayLabel, streetLine } from './format'

/**
 * What we would send to a last-mile delivery API when an order is placed.
 * Shaped like Uber Direct's structured drop-off: street line and unit go in SEPARATE
 * `street_address` entries, and lat/lng travel with the address so the courier gets the pin.
 * (Uber Direct expects `dropoff_address` as a JSON-encoded string of this object.)
 */
export function toDropoffPayload(a: SavedAddress) {
  const unit = [a.floor && `Floor ${a.floor}`, a.door && `Door ${a.door}`, a.buildingName]
    .filter(Boolean)
    .join(', ')
  return {
    dropoff_name: displayLabel(a),
    dropoff_address: {
      street_address: [streetLine(a.postal), unit].filter(Boolean),
      city: a.postal.city,
      state: a.postal.state,
      zip_code: a.postal.postcode,
      country: a.postal.countryCode,
    },
    dropoff_latitude: Number(a.pin.lat.toFixed(6)),
    dropoff_longitude: Number(a.pin.lng.toFixed(6)),
    dropoff_notes: [DROPOFF_OPTIONS[a.dropoff].courierText, a.instructions].filter(Boolean).join('. '),
  }
}
