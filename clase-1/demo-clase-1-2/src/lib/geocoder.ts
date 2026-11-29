/**
 * Thin client for the Photon geocoder (https://github.com/komoot/photon).
 * Every provider (Google Places, Mapbox, HERE...) returns a different shape, so the rest of
 * the app only sees our own `GeoResult`. Swapping providers means rewriting this file only.
 */
import { GEOCODER, RESTAURANT } from '../config'
import type { GeoResult, LatLng, PostalAddress } from '../types'
import { distanceMeters } from './geo'
import { streetLine } from './format'

interface PhotonProperties {
  osm_type?: string
  osm_id?: number
  type?: string
  name?: string
  street?: string
  housenumber?: string
  postcode?: string
  locality?: string
  district?: string
  city?: string
  county?: string
  state?: string
  country?: string
  countrycode?: string
}

interface PhotonFeature {
  geometry: { coordinates: [number, number] } // GeoJSON order: [lng, lat]
  properties: PhotonProperties
}

interface PhotonResponse {
  features: PhotonFeature[]
}

export class GeocoderError extends Error {}

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError'
}

/** Results too coarse to deliver to. */
const IGNORED_TYPES = new Set(['country', 'state', 'county'])
/** Photon sometimes puts the city in `name` for city-level results. */
const AREA_TYPES = new Set(['city', 'district', 'locality'])

/** In-memory cache: the same query/pin should never hit the network twice in a session. */
const cache = new Map<string, unknown>()

async function fetchPhoton(path: string, params: URLSearchParams, signal?: AbortSignal) {
  const url = `${GEOCODER.baseUrl}${path}?${params}`
  if (cache.has(url)) return cache.get(url) as PhotonResponse
  let res: Response
  try {
    res = await fetch(url, { signal })
  } catch (err) {
    if (isAbortError(err)) throw err
    throw new GeocoderError('Address service unreachable. Check your connection.')
  }
  if (!res.ok) throw new GeocoderError(`Address service error (${res.status}).`)
  const data = (await res.json()) as PhotonResponse
  cache.set(url, data)
  return data
}

function toResult(f: PhotonFeature): GeoResult {
  const p = f.properties
  const [lng, lat] = f.geometry.coordinates
  const kind = p.type ?? 'other'
  const street = p.street ?? (kind === 'street' ? (p.name ?? '') : '')
  const postal: PostalAddress = {
    street,
    houseNumber: p.housenumber ?? '',
    postcode: p.postcode ?? '',
    district: p.district ?? p.locality ?? '',
    city: p.city ?? (AREA_TYPES.has(kind) ? (p.name ?? '') : (p.locality ?? p.county ?? '')),
    state: p.state ?? '',
    country: p.country ?? '',
    countryCode: (p.countrycode ?? '').toUpperCase(),
  }
  const line = streetLine(postal)
  // A POI or building name ("Museo del Prado") is a better title than the street.
  const name = p.name && p.name !== street && !AREA_TYPES.has(kind) ? p.name : ''
  const place = [postal.postcode, postal.city].filter(Boolean).join(' ')
  const title = name || line || p.name || postal.city || 'Unnamed place'
  const subtitle = AREA_TYPES.has(kind)
    ? [postal.city !== title ? postal.city : '', postal.state, postal.country].filter(Boolean).join(', ')
    : [name ? line : '', place].filter(Boolean).join(', ')

  return {
    id: `${p.osm_type ?? ''}${p.osm_id ?? ''}@${lat.toFixed(6)},${lng.toFixed(6)}`,
    title,
    subtitle,
    point: { lat, lng },
    postal,
    kind,
  }
}

/** OSM often has the same building as several POIs (shop, hostel, plain address). Keep the first. */
function dedupe(results: GeoResult[]): GeoResult[] {
  const seen = new Set<string>()
  return results.filter((r) => {
    const key = r.postal.houseNumber
      ? `${r.postal.street}|${r.postal.houseNumber}|${r.postal.postcode}`
      : `${r.title}|${r.subtitle}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Autocomplete. Biased (not restricted) to the area around the kitchen. */
export async function searchAddresses(
  query: string,
  signal?: AbortSignal,
  near: LatLng = RESTAURANT.location,
): Promise<GeoResult[]> {
  const q = query.trim()
  if (q.length < GEOCODER.minQueryLength) return []
  const params = new URLSearchParams({
    q,
    limit: '10',
    lang: GEOCODER.lang,
    lat: near.lat.toFixed(4),
    lon: near.lng.toFixed(4),
    // Tuned for city-scale delivery: rank nearby matches first.
    zoom: '16',
    location_bias_scale: '0',
  })
  const data = await fetchPhoton('/api', params, signal)
  const results = data.features
    .filter((f) => !IGNORED_TYPES.has(f.properties.type ?? ''))
    .map(toResult)
  // If the user typed a number ("Gran Via 28"), exact house-number matches go first (sort is stable).
  const typedNumber = q.match(/\b(\d+[a-z]?)\b/i)?.[1]?.toLowerCase()
  if (typedNumber) {
    const matches = (r: GeoResult) => Number(r.postal.houseNumber.toLowerCase() === typedNumber)
    results.sort((a, b) => matches(b) - matches(a))
  }
  return dedupe(results).slice(0, GEOCODER.maxResults)
}

/**
 * Pin → address. Prefers a real address with a house number within ~30 m of the pin,
 * otherwise the nearest feature (often just a street).
 */
export async function reverseGeocode(point: LatLng, signal?: AbortSignal): Promise<GeoResult | null> {
  const params = new URLSearchParams({
    lat: point.lat.toFixed(5), // ~1 m precision, also makes the cache effective
    lon: point.lng.toFixed(5),
    limit: '6',
    lang: GEOCODER.lang,
  })
  const data = await fetchPhoton('/reverse', params, signal)
  const results = data.features.map(toResult)
  const withNumber = results.find(
    (r) => r.postal.houseNumber && distanceMeters(r.point, point) <= 30,
  )
  return withNumber ?? results[0] ?? null
}
