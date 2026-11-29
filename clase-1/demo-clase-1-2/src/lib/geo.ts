import { RESTAURANT } from '../config'
import type { LatLng } from '../types'

const EARTH_RADIUS_M = 6_371_000

/** Great-circle distance in metres (haversine). Plenty accurate at city scale. */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h))
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toFixed(meters < 10_000 ? 1 : 0)} km`
}

export interface ZoneCheck {
  inZone: boolean
  distanceMeters: number
}

/** POC delivery zone: a circle around the kitchen. Real apps use per-store polygons (GeoJSON). */
export function checkDeliveryZone(point: LatLng): ZoneCheck {
  const d = distanceMeters(RESTAURANT.location, point)
  return { inZone: d <= RESTAURANT.deliveryRadiusKm * 1000, distanceMeters: d }
}

export interface GpsFix {
  point: LatLng
  accuracyMeters: number
}

/** Promise wrapper around the browser Geolocation API. Needs HTTPS (or localhost). */
export function getCurrentPosition(): Promise<GpsFix> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('This browser has no geolocation support.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          point: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          accuracyMeters: pos.coords.accuracy,
        }),
      (err) => {
        const messages: Record<number, string> = {
          1: 'Location permission denied. Search your address instead.',
          2: 'Your location is unavailable right now.',
          3: 'Getting your location took too long.',
        }
        reject(new Error(messages[err.code] ?? err.message))
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    )
  })
}
