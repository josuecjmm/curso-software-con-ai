# How to build it: technical approach

How the **Lucky Lantern** POC is built, why, and what changes for production.

## 1. POC goals and constraints

- Runs in a **browser**, **mobile-first**, built with **React + Vite** (TypeScript).
- **No backend and no API keys**: anyone in the class can clone it and run `npm run dev`.
- Reproduces the core of what Uber Eats and Glovo do: search → confirm pin → details → save → reuse.

## 2. Architecture

```
┌──────────────────────────── Browser ─────────────────────────────┐
│                                                                  │
│  React screens (src/components)                                  │
│    AddressList · Search · Pin · Details · Courier                │
│        │                                                         │
│  Hooks (src/hooks)                                               │
│    useAddressBook  useScreenStack  useDebouncedValue             │
│        │                                                         │
│  Domain logic, pure functions (src/lib)                          │
│    addressBook  validation  geo  format  deliveryPayload         │
│        │                         │                               │
│  Adapters                        │                               │
│    storage.ts ── localStorage    geocoder.ts ── fetch ─────────────▶ Photon (komoot) geocoder
│                                  Leaflet TileLayer ────────────────▶ OpenStreetMap tiles
└──────────────────────────────────────────────────────────────────┘
```

Two **adapters** isolate the outside world:

- `src/lib/geocoder.ts`: the only file that knows Photon's response format. Switching to Google Places, Mapbox or HERE means rewriting this file only.
- `src/lib/storage.ts`: the only file that knows about `localStorage`. Replace `loadBook` / `saveBook` with API calls to go multi-device.

Business rules (`addressBook.ts`, `validation.ts`) are **pure functions**. They are easy to unit test and can be moved to a backend unchanged.

## 3. Screen flow

```mermaid
flowchart LR
    L[Address list] -->|Add| S[Search]
    S -->|pick result with number| P1[Pin: refine]
    S -->|pick street / place| P2[Pin: follow]
    S -->|Use my location| P2
    S -->|Set on map| P2
    P1 -->|Confirm| D[Details form]
    P2 -->|Confirm| D
    D -->|Edit pin| P1
    D -->|Change address| S
    D -->|Save| L
    L -->|Edit| D
    L -->|Courier view| C[Courier]
```

**Two pin modes**, the key UX decision:

| Mode | When | What moving the map does |
|---|---|---|
| `refine` | User picked a full address (with house number) | Address text stays fixed. The pin only marks the exact entrance. Drift warning if moved more than 150 m |
| `follow` | GPS, "set on map", or a result without a house number | Address follows the pin: reverse-geocoded once the map stops moving (debounced 300 ms, previous request aborted) |

**Fixed centre pin:** the pin is an HTML overlay at the map centre. The user moves the *map*, not the pin, which is much easier with a thumb than dragging a small marker. Zoom is set to `'center'` (`scrollWheelZoom`, `touchZoom`, `doubleClickZoom`) so pinch-zooming never moves the chosen spot.

**Navigation:** a small stack navigator (`useScreenStack`) wired to `history.pushState`, so the Android back button and the iOS back-swipe move between steps. No router is needed for 5 screens.

## 4. Data model

```ts
interface SavedAddress {
  id: string
  label: 'home' | 'work' | 'other'
  customLabel: string                 // "Mom's place"
  postal: {                           // human-readable, from geocoder, user-correctable
    street: string; houseNumber: string; postcode: string; district: string
    city: string; state: string; country: string; countryCode: string
  }
  pin: { lat: number; lng: number }   // SOURCE OF TRUTH for the courier
  geocodedPoint: { lat: number; lng: number } | null  // where the geocoder put it, for drift metrics
  source: 'search' | 'gps' | 'map'    // how it was entered, for data-quality analytics
  buildingType: 'house' | 'apartment' | 'office' | 'other'
  floor: string
  door: string                        // apartment / unit, never mixed into `street`
  buildingName: string
  dropoff: 'meet_at_door' | 'meet_outside' | 'meet_in_lobby' | 'leave_at_door' | 'leave_at_reception'
  instructions: string                // ≤ 250 chars
  createdAt: string; updatedAt: string; lastUsedAt: string | null
}

interface AddressBook { version: 1; selectedId: string | null; addresses: SavedAddress[] }
```

Design choices, and where they come from:

- `pin` separate from `postal`: Uber always geocodes but lets the pin win; Glovo's "two blocks away" incident.
- `geocodedPoint` kept: lets you measure pin drift, the equivalent of Uber's 1 km sanity check.
- `floor` / `door` / `buildingName` separate: Uber Direct rule and Glovo's Partners API fields.
- `buildingType` drives the form: Glovo's wizard.
- `version: 1` in storage: allows migrations when the shape changes.

## 5. Choosing a geocoder (autocomplete + reverse)

| Provider | Key needed | Autocomplete allowed | Notes |
|---|---|---|---|
| **Photon** public server (`photon.komoot.io`), **used in the POC** | No | Yes (search-as-you-type) | Free *"as long as the number of requests stay in a reasonable limit"*; *"extensive usage will be throttled or completely banned"*; no SLA. CORS enabled (`Access-Control-Allow-Origin: *`, checked). `lang` only supports `default`, `en`, `de`, `fr` (`es` returns HTTP 400, checked). Can be self-hosted |
| **Nominatim** public server (`nominatim.openstreetmap.org`) | No | **No** | See the warning below |
| Google Places Autocomplete | Yes | Yes | Best global coverage of house numbers and POIs. Paid, billed per request/session. Requires showing Google attribution |
| Mapbox Search Box / Geocoding | Yes | Yes | Good coverage, free tier then paid. Pairs well with Mapbox / MapLibre maps |
| HERE Autosuggest | Yes | Yes | Strong in Europe, free tier then paid |
| Self-hosted Photon / Pelias / Nominatim | No (your server) | Yes (your server, your rules) | Needs ops work and OSM data imports; no per-request cost |

> ⚠️ **Nominatim usage policy:** read the [Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/) before using the public server. It allows an absolute maximum of **1 request per second** across *all* your users, requires an identifying User-Agent or Referer, requires **caching** results, and **strictly forbids client-side auto-complete search**. It also says apps must be able to switch service at any time. That is why this POC does **not** use it for the search box. A self-hosted Nominatim is not covered by that policy.

**Request hygiene in the POC** (`geocoder.ts` + `SearchScreen.tsx`):

- Debounce input by 350 ms; minimum 3 characters.
- `AbortController` cancels the previous request, so a slow response never overwrites a newer one.
- In-memory cache: the same query or pin (rounded to 5 decimals, ~1 m) is never fetched twice.
- Location bias towards the kitchen (`lat`, `lon`, `zoom=16`, `location_bias_scale=0`). This was tuned with live queries: the defaults ranked *Alcalá de Henares* above *Calle de Alcalá* in Madrid.
- Exact house-number matches are moved to the top.
- Duplicates are removed: OSM often has the same building as a plain address plus several shops.

## 6. Map tiles

The POC uses OpenStreetMap's standard tiles through Leaflet (`react-leaflet`). The [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/) allows *normal interactive viewing* for low-traffic apps if:

- attribution is **clearly visible** (the pin screen's bottom panel sits *below* the map so it never covers the attribution),
- the browser's default User-Agent and Referer are sent (no `no-referrer` policy),
- there is no bulk prefetching and no offline use,
- the tile URL can be changed without a release (it's `VITE_TILE_URL`).

For production, use a commercial tile provider (MapTiler, Stadia, Mapbox, Google) or self-host vector tiles with MapLibre.

## 7. Validation rules

| Rule | Type | Why |
|---|---|---|
| Street required | Error | Courier and support need it |
| Building type required | Error | Drives which details we ask for (Glovo pattern) |
| Apartment → floor **or** door | Error | Most failed apartment deliveries are a missing unit |
| Instructions ≤ 250 chars, custom label ≤ 30 | Error | Keeps the courier screen readable |
| Max 10 addresses | Error | Keeps the list usable; Uber allows 2 saved places |
| No house number | Warning | Common and sometimes legitimate (rural areas, some countries) |
| Pin more than 150 m from geocoded point | Warning | Probably a mis-drag, or a geocoder error |
| Outside delivery radius | Warning | May be valid for another store; never silently block |
| Same place already saved (≤ 25 m, same floor/door) | Warning | Avoid duplicates |
| Office without company/building | Warning | Receptions route by company name |

Errors only appear after the first save attempt. Warnings are always visible. **Nudge, don't block**, like the big apps.

## 8. Mobile-friendliness details

- `viewport-fit=cover` + `env(safe-area-inset-*)` padding for notches and the home bar.
- Inputs at **16 px**, so iOS Safari doesn't zoom on focus.
- Tap targets of at least 44 px; sticky primary button at the bottom; full-height map with `100dvh`.
- `enterKeyHint="search"`, `autoComplete` hints, `autoFocus` on the search box.
- History-backed navigation (Android back button works).
- Geolocation with `enableHighAccuracy`, a 10 s timeout, and a visible accuracy warning.
- **Geolocation only works on HTTPS or `localhost`.** On a phone over `http://192.168.x.x` it is blocked by the browser; search and "set on map" still work. (`crypto.randomUUID` has the same limit, so the app falls back to its own id generator.)
- On desktop the app renders as a phone-width card.

## 9. From POC to production

1. **Backend API** (any stack):
   ```
   GET    /me/addresses            → AddressBook
   POST   /me/addresses            → create (server validates + re-geocodes)
   PATCH  /me/addresses/:id        → update
   DELETE /me/addresses/:id
   POST   /me/addresses/:id/select → set delivery address
   ```
2. **Database**: Postgres + PostGIS, `pin geography(Point, 4326)`, an index on `user_id`. Store the geocoder's place id and raw response for audits.
3. **Delivery zones as polygons** per store (`ST_Contains(zone.polygon, address.pin)`), drawn by ops, with different fees or ETAs per ring.
4. **Server-side geocoding through a proxy**: hides API keys, adds caching and rate limiting, and lets you switch provider per market (the Glovo Kazakhstan lesson).
5. **Address snapshot on each order**: copy the address into the order at checkout, so later edits don't change past orders. Uber also locks the drop-off once the courier is close.
6. **Privacy (GDPR / local laws)**: addresses and notes are personal data. Encrypt at rest, show them to couriers only during the active delivery, never log them, and define retention.
7. **Feedback loop**: let couriers flag "pin was wrong / entrance is here". Store corrected entrance points per building and suggest them to the next customer.
8. **Metrics**: % with house number, median pin drift, % outside zone, courier calls per order, failed deliveries per address.
9. **Tests**: unit tests for the pure functions in `src/lib`, plus e2e tests (Playwright) for the 4-step flow on a mobile viewport.
