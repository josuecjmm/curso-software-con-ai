# How Glovo handles delivery addresses

Research notes for the **Lucky Lantern** address POC (researched November 2026).

Each fact carries a confidence tag:

| Tag | Meaning |
|---|---|
| **[doc]** | Glovo's own help pages, tech blog or API docs |
| **[doc, snippet]** | From Glovo's own pages, but read through search-engine excerpts: the tech blog blocks automated readers and the Partners API docs render client-side |
| **[3p]** | Third-party guide or case study |

---

## 1. The customer flow

```
"What's your address?" ──search OR drop a pin──▶ Confirm on map ──▶ Building type ──▶ Floor / door / notes ──▶ Delivery-area check ──▶ Saved
                                                                     house │ apartment │ office
```

- The address book on glovoapp.com is a **multi-step wizard**. You **search by text or drop a pin on a map**, pick a **building type (house, apartment or office)**, then add the **floor and door number**. **[doc, snippet]** (Glovo Tech Blog)
- You set the address from the main screen and must **choose the correct city** from a drop-down. Glovo is organised by city. **[doc]** (Glovo FAQ)
- Glovo publishes a **coverage map** of where it operates. **[doc]**
- After a location is confirmed, Glovo runs **delivery-area validation**, then persists the address and continues checkout. **[doc, snippet]**
- Orders to more than one delivery address have to be placed on the website, not in the app. **[doc]** (Glovo FAQ)

## 2. The data Glovo passes on for each order

Glovo's **Partners API** exposes these order address fields: **[doc, snippet]**

| Field | Example from Glovo's docs |
|---|---|
| floor number | (no example in the excerpt) |
| door number | (no example in the excerpt) |
| `building_name` | `"The Conrad"` |
| `additional_information` (free text for the courier) | `"The red door next to the blue sign."` |

We could not read the full schema, so exact field names for floor, door and coordinates are unconfirmed.

The example note, *"The red door next to the blue sign"*, shows what couriers actually need: **landmarks**, not just postal data.

## 3. Case study: Kazakhstan and the "pin two blocks away" problem

From Glovo's tech blog post *"Why Boundaries Matter: Solving Glovo's Map Integration in Kazakhstan"*: **[doc, snippet]**

- **Problem:** with global map data, a customer's pin *landed two blocks away, in an empty area*, and *the courier called, confused*. The customer had to describe landmarks over the phone.
- **Context:** in Kazakhstan, Glovo runs as an **embedded web app inside the Kaspi.kz super-app**. A Glovo Tech post on LinkedIn sums up the fix as *swapping global data for local precision*.
- **Solution:** Kaspi renders **its own full-screen map** on top of Glovo's WebView. When the customer confirms a location, Kaspi calls a **registered callback** with the result. Glovo then handles it *"exactly as it would any other selected address"*: **delivery area validation, persistence and checkout continuation**.
- A map vendor's case study (Urbi) says Glovo used its detailed maps of Kazakhstan's cities. **[3p]**

**Lesson:** map and geocoding quality is **local**. Keep the "location picker" behind an interface so a market can swap providers without touching the rest of the flow. The POC does this: every geocoder call lives in `src/lib/geocoder.ts`, and the rest of the app only sees our own `GeoResult` type.

## 4. Local advice from the field

A delivery guide for Bulgaria tells customers to *"enter the block, entrance, floor and intercom name, and check the exact pin because coverage is address-specific"*. **[3p]** That covers the common failure modes: apartment blocks with several entrances, intercoms labelled by surname, and a coverage check that depends on the pin.

---

## 5. Takeaways applied in the POC

| Glovo pattern | POC implementation |
|---|---|
| Search **or** drop a pin | Search screen offers text search, "Use my current location" and "Set the pin on the map" |
| Building type drives the form | `buildingType` (house / apartment / office / other). Apartment asks floor + door (one required); office asks company/building |
| Floor and door as separate fields | `floor`, `door`, `buildingName` |
| Free-text landmark notes | `instructions` with quick-add chips ("Call me when you arrive", "Gate code"…) |
| Delivery-area validation at address time | `checkDeliveryZone()`: radius around the kitchen, shown on the map, in search results, in the form and on each card |
| Pluggable map provider per market | Geocoder and tiles are config values (`VITE_PHOTON_URL`, `VITE_TILE_URL`); provider code is isolated in one module |

---

## Sources

- Glovo Tech Blog: [Why Boundaries Matter: Solving Glovo's Map Integration in Kazakhstan](https://tech-blog.glovoapp.com/blog/why-boundaries-matter-solving-glovos-map-integration-in-kazakhstan/) (blocks automated readers, so it was read through search excerpts)
- Glovo: [Help & support / FAQ](https://glovoapp.com/en/faq)
- Glovo: [Partners API documentation](https://api-docs.glovoapp.com/partners/index.html) (renders client-side; fields read through search excerpts)
- Urbi: [Glovo case study](https://www.urbi.ae/case/glovo) **[3p]**
- Bento Travel: [Bulgaria food delivery guide](https://www.bento.travel/bulgaria/food-delivery) **[3p]**
