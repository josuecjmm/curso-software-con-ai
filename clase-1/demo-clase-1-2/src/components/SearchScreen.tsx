import { useEffect, useState } from 'react'
import { GEOCODER } from '../config'
import { checkDeliveryZone, formatDistance, getCurrentPosition, type GpsFix } from '../lib/geo'
import { isAbortError, searchAddresses } from '../lib/geocoder'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import type { GeoResult } from '../types'
import { Icon } from './Icon'
import { TopBar } from './TopBar'

interface Props {
  title: string
  onBack: () => void
  onPick: (result: GeoResult) => void
  onGps: (fix: GpsFix) => void
  onMap: () => void
}

interface SearchResponse {
  q: string
  results: GeoResult[]
  error?: string
}

export function SearchScreen({ title, onBack, onPick, onGps, onMap }: Props) {
  const [query, setQuery] = useState('')
  const [response, setResponse] = useState<SearchResponse>({ q: '', results: [] })
  const [locating, setLocating] = useState(false)
  const [gpsError, setGpsError] = useState('')

  const q = useDebouncedValue(query.trim(), GEOCODER.debounceMs)
  const active = q.length >= GEOCODER.minQueryLength

  useEffect(() => {
    if (!active) return
    // Abort the previous request so a slow old response never overwrites a newer one.
    const ctrl = new AbortController()
    searchAddresses(q, ctrl.signal)
      .then((results) => setResponse({ q, results }))
      .catch((err: unknown) => {
        if (isAbortError(err)) return
        setResponse({ q, results: [], error: err instanceof Error ? err.message : 'Search failed.' })
      })
    return () => ctrl.abort()
  }, [q, active])

  const typed = query.trim()
  const longEnough = typed.length >= GEOCODER.minQueryLength
  const settled = active && response.q === q && typed === q
  const loading = longEnough && !settled
  // Keep showing the previous suggestions while the next ones load (no flicker while typing).
  const results = longEnough && response.q ? response.results : []

  const useMyLocation = async () => {
    setGpsError('')
    setLocating(true)
    try {
      onGps(await getCurrentPosition())
    } catch (err) {
      setGpsError(err instanceof Error ? err.message : 'Could not get your location.')
    } finally {
      setLocating(false)
    }
  }

  return (
    <div className="screen">
      <TopBar title={title} onBack={onBack} />
      <main className="screen-body">
        <label className="search-box">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Street and number, e.g. Calle Mayor 10"
            aria-label="Search for an address"
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className="icon-btn small" onClick={() => setQuery('')} aria-label="Clear">
              <Icon name="close" size={18} />
            </button>
          )}
        </label>

        <div className="quick-actions">
          <button type="button" className="quick-action" onClick={useMyLocation} disabled={locating}>
            <Icon name="locate" />
            <span>{locating ? 'Getting your location…' : 'Use my current location'}</span>
          </button>
          <button type="button" className="quick-action" onClick={onMap}>
            <Icon name="map" />
            <span>Set the pin on the map</span>
          </button>
        </div>
        {gpsError && <p className="notice notice-warn">{gpsError}</p>}

        {loading && <p className="muted small search-status">Searching…</p>}
        {settled && response.error && <p className="notice notice-warn">{response.error}</p>}
        {settled && !response.error && results.length === 0 && (
          <div className="no-results">
            <p>No matches for “{q}”.</p>
            <p className="muted small">Try street + number, or place the pin on the map yourself.</p>
          </div>
        )}

        {results.length > 0 && (
          <ul className="results" aria-label="Suggestions">
            {results.map((r, i) => {
              const zone = checkDeliveryZone(r.point)
              return (
                <li key={`${r.id}-${i}`}>
                  <button type="button" className="result" onClick={() => onPick(r)}>
                    <span className="result-icon">
                      <Icon name="pin" />
                    </span>
                    <span className="result-text">
                      <strong>{r.title}</strong>
                      {r.subtitle && <span className="muted">{r.subtitle}</span>}
                      {!r.postal.houseNumber && r.kind !== 'house' && (
                        <span className="hint">No street number: you will place the pin next</span>
                      )}
                    </span>
                    <span className={`result-distance${zone.inZone ? '' : ' is-out'}`}>
                      {formatDistance(zone.distanceMeters)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {!active && !query && (
          <p className="muted small search-tip">
            Tip: type the street <em>and</em> the number. Results near the kitchen come first.
          </p>
        )}

        <p className="attribution">
          Search by <a href="https://photon.komoot.io" target="_blank" rel="noreferrer">Photon</a> · ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            OpenStreetMap
          </a>{' '}
          contributors
        </p>
      </main>
    </div>
  )
}
