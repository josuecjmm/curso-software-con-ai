# 🥡 Lucky Lantern: delivery address POC

A proof of concept for **saving delivery addresses** in a Chinese food delivery app, modelled on how **Uber Eats** and **Glovo** do it.

React + Vite + TypeScript, mobile-first, runs entirely in the browser. No backend, no API keys.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

Other scripts: `npm run build` (type-check + production build), `npm run preview`, `npm run lint`.

### Try it on your phone

```bash
npm run dev -- --host   # then open http://<your-computer-ip>:5173 on the phone (same Wi-Fi)
```

Over plain `http://` on a LAN IP, browsers **block geolocation**, so "Use my current location" won't work there. Search and "Set the pin on the map" still do. For GPS on a phone, serve over HTTPS (a tunnel such as `cloudflared` or `ngrok`, or `@vitejs/plugin-basic-ssl`).

## What it does

1. **Add an address** three ways: text search with autocomplete, *use my current location* (GPS), or *set the pin on the map*.
2. **Confirm the exact spot** on a full-screen map with a fixed centre pin (move the map, not the pin):
   - a full address keeps its text, and the pin marks the entrance (warns if you drag it more than 150 m away);
   - GPS, map, or a street without a number makes the pin drive the address (reverse geocoding).
3. **Add details**: building type (house / apartment / office / other), floor, door, building name, drop-off option (*meet at door*, *leave at door*…), courier instructions, and a label (Home / Work / custom).
4. **Reuse**: pick the delivery address from the list. Edit, delete, and check the delivery zone.
5. **Courier view**: what the rider would see, *Navigate* links, and the Uber Direct-style JSON payload.

Data lives in `localStorage` (this browser only). The empty state has **"Load 3 demo addresses"**; one of them is outside the delivery zone on purpose.

## Suggested demo script (5 min)

1. Load demo addresses. Point out the selected address, the ETA, and the *Outside delivery area* chip.
2. *Add new address* → type `Gran Via 28` → pick the result → drag the map far away to show the **drift warning** → drag back → confirm.
3. Save without choosing a type to show **validation**. Choose *Apartment* to show that floor/door is required. Save.
4. *Add new address* → *Set the pin on the map* → move around and watch the address **follow the pin**.
5. Open the **courier view** (bike icon) → expand the API payload.
6. Reload the page: the addresses persist.

## Project structure

```
docs/                         Research + design notes (start here)
src/
  config.ts                   Restaurant location, delivery radius, providers, rules
  types.ts                    Address data model
  App.tsx                     Screen flow (list → search → pin → details)
  components/                 One file per screen + small map/UI pieces
  hooks/                      useAddressBook (state + persistence), useScreenStack (history-aware nav)
  lib/
    geocoder.ts               Photon adapter (search + reverse), cache, dedupe, ranking
    addressBook.ts            Pure business rules (upsert, Home/Work slots, select, delete)
    validation.ts             Errors vs warnings
    geo.ts                    Distance, delivery zone, browser geolocation
    format.ts                 Per-country street formatting, labels, drop-off texts
    storage.ts                localStorage adapter (swap for an API)
    deliveryPayload.ts        Uber Direct-style payload for the courier
    demoData.ts               Sample addresses
```

## Configuration

Defaults are in `src/config.ts`. Override them with `.env.local` (see `.env.example`):
the kitchen location (default: **Madrid centre**), delivery radius (5 km), geocoder URL and tile URL. Set the kitchen to your own city so local searches rank first.

## Research docs

| Doc | What's inside |
|---|---|
| [01 · Uber Eats research](docs/01-uber-eats-research.md) | Customer flow, saved places, drop-off options, Uber Direct address rules, GPS accuracy |
| [02 · Glovo research](docs/02-glovo-research.md) | Address wizard, building types, Partners API fields, the Kazakhstan map case study |
| [03 · Comparison & best practices](docs/03-comparison-and-best-practices.md) | Side-by-side table, pitfalls and mitigations, production checklist |
| [04 · How to build it](docs/04-how-to-build-it.md) | Architecture, data model, geocoder choice and usage policies, validation, mobile UX, path to production |

## Third-party services and their limits

- **Geocoding:** [Photon](https://photon.komoot.io) public demo server by komoot. Free for reasonable, low-volume use, with no SLA. Heavy use gets throttled or banned. Self-host it or switch provider for real traffic.
- **Map tiles:** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/). Fine for interactive demo use with visible attribution; not for production traffic.
- **Not used:** the public Nominatim server, because its [usage policy](https://operations.osmfoundation.org/policies/nominatim/) forbids client-side autocomplete and caps usage at 1 request/second for the whole app. See doc 04.

## Limitations (it's a POC)

- No accounts and no backend: addresses don't sync across devices.
- The delivery zone is a circle, not per-store polygons.
- OpenStreetMap house-number coverage varies by city, which is the reason for the pin step and the editable number field.
- Address formatting covers a few countries; use a real formatter in production.
