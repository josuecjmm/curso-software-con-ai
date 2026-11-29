import type { LatLng } from './types'

/**
 * Everything you may want to change for a demo lives here.
 * Values can also be overridden with Vite env vars (see .env.example).
 */

const env = import.meta.env

export const RESTAURANT = {
  name: 'Lucky Lantern',
  tagline: 'Chinese kitchen · delivery',
  /** Kitchen location. Used to bias address search and to check the delivery zone. Default: Madrid centre. */
  location: {
    lat: Number(env.VITE_RESTAURANT_LAT ?? 40.4168),
    lng: Number(env.VITE_RESTAURANT_LNG ?? -3.7038),
  } satisfies LatLng,
  /** Simple radius-based delivery zone. Production apps use polygons drawn per store. */
  deliveryRadiusKm: Number(env.VITE_DELIVERY_RADIUS_KM ?? 5),
}

export const GEOCODER = {
  /**
   * Photon (komoot) public demo server: free, no API key, CORS enabled, supports
   * search-as-you-type. Fine for a low-traffic POC; self-host or switch provider for production.
   * Do NOT swap this for nominatim.openstreetmap.org: its usage policy forbids client-side autocomplete.
   */
  baseUrl: env.VITE_PHOTON_URL ?? 'https://photon.komoot.io',
  /** Photon only supports: default (local names), en, de, fr. `default` keeps street names as couriers see them. */
  lang: 'default',
  minQueryLength: 3,
  debounceMs: 350,
  maxResults: 6,
}

export const MAP = {
  /** OSM standard tiles: OK for low-traffic interactive use with visible attribution. */
  tileUrl: env.VITE_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  pinZoom: 17,
}

export const RULES = {
  /** Warn when the confirmed pin is this far from where the geocoder placed the address. */
  pinDriftWarnMeters: 150,
  /** Warn when the GPS fix is less precise than this. */
  gpsAccuracyWarnMeters: 80,
  /** Two saved addresses closer than this (and same floor/door) are probably duplicates. */
  duplicateMeters: 25,
  instructionsMaxLength: 250,
  customLabelMaxLength: 30,
  maxSavedAddresses: 10,
}
