# Uber Eats vs Glovo: comparison and best practices

Summary of [01-uber-eats-research.md](./01-uber-eats-research.md) and [02-glovo-research.md](./02-glovo-research.md), plus general last-mile lessons.

## 1. Side by side

| Aspect | Uber Eats | Glovo | Lucky Lantern POC |
|---|---|---|---|
| Entry methods | Search with autocomplete, saved/recent places | Search **or** drop a pin; pick city | Search, GPS ("use my location"), set pin on map |
| Pin confirmation | "Adjust pin" on a map | Confirm on map (local map partner in Kazakhstan) | Full-screen map with a **fixed centre pin**: you move the map, not the pin |
| Unit details | Apt / Suite / Floor, building name | **Building type** (house / apartment / office) → floor, door | Building type → floor, door / apt, building name |
| Courier notes | Free text (gate codes, etc.) + drop-off option | Free text (`additional_information`) | Free text (250 chars) + quick-add chips |
| Drop-off preference | Meet at door / Meet outside / Leave at door… | Not documented | 5 options in 2 groups: *hand it to me* / *leave it* |
| Saved addresses | Up to 2 saved places (Home, Work) | Address book | Home + Work slots + "Other" with custom names (max 10) |
| Coverage check | Per restaurant *(observed)* | **Delivery-area validation** right after confirming | Radius check shown in search results, on the map, in the form and on cards |
| Data sent to courier | Structured address + lat/lng + notes | Floor, door, building, notes + coordinates | Uber Direct-style payload (see *Courier view*) |

UI details marked *observed* (and most of the Uber Eats customer screens) come from how the apps commonly look, not from official docs. Docs 01 and 02 tag each fact's confidence.

## 2. Patterns both apps share

1. **Two-part address: text for humans, point for routing.** The postal address is for people (customer, support, receipts). The **pin** is what the courier navigates to. Store both.
2. **The user confirms the pin.** Geocoders and GPS are often off by tens to hundreds of metres (more than 100 m GPS error in cities, per Uber Engineering). One map screen fixes most of it.
3. **Unit data is structured, not appended to the street.** Apartment/floor/door live in their own fields. Uber Direct says so explicitly.
4. **Free-text notes carry what structure cannot.** Landmarks, gate codes, "the bell is broken". Glovo's own example is *"The red door next to the blue sign."*
5. **Coverage is checked against the pin.** Whether a store delivers depends on the exact point, not on the city or postcode.
6. **Labels make reuse fast.** Home and Work as one-tap choices.

## 3. Common pitfalls and how the POC handles them

| Pitfall | Why it happens | POC mitigation |
|---|---|---|
| Pin lands on the street centroid or the wrong block | Geocoder returns street-level or POI results; OSM data has gaps | Pin confirmation step; results without a house number open the map in **follow** mode so the pin finds the number |
| Pin dragged far away by mistake | Fat-finger drag on mobile | Drift warning over 150 m, with an option to "use the address at the pin instead" |
| GPS fix is imprecise | Indoors, urban canyons | Shows "approximate (±X m)" when accuracy is over 80 m |
| Missing house number | Rural areas, LatAm/Africa addressing, OSM gaps | Number field is highlighted and editable; warning (not blocking) |
| Apartment without door | Users skip optional fields | For *apartment*, floor **or** door is required |
| Duplicate addresses | Users add the same place twice | Warns when a saved address is within 25 m with the same floor and door |
| Address outside coverage | Users move or order for others | Saves anyway (it might be in range of another store) but flags it everywhere |
| Wrong street-number order | "10 Downing St" vs "Calle Mayor, 10" | Small per-country formatter (`streetLine`); production should use a real address formatter |
| Search ranks the wrong city first | "Alcalá 50" matches *Alcalá de Henares* | Results biased to the kitchen location; exact house-number matches first; distance shown on each result |

## 4. How precise does a food-delivery address need to be?

- One logistics vendor (Locus) notes that pizza delivery can tolerate about **200 m** of geocoding error, while parcel delivery needs much more precision.
- TomTom points out that standard geocoding often only gets you within *a couple of hundred feet* of the unit at complex addresses. The hard part is the **"last 100 meters"**.
- For food (hot, time-boxed, courier on a bike) the realistic goal is: the **right building entrance**, plus floor and door, plus a note. That is exactly what the pin + details + notes flow captures.

## 5. Checklist for a production-grade address feature

- [ ] Autocomplete biased to the user/store location, with debouncing and request cancellation
- [ ] Map confirmation with a fixed centre pin, zooming around the pin
- [ ] Separate `postal` and `pin`; keep the original geocoded point to measure drift
- [ ] Structured unit fields driven by building type
- [ ] Drop-off option enum + free-text notes with a length limit
- [ ] Coverage check against **polygons** per store (not just a radius)
- [ ] Server-side validation (never trust the client), deduplication, max addresses per user
- [ ] Privacy: addresses are personal data. Show them to couriers only during an active delivery; set retention rules
- [ ] Feedback loop: couriers report "pin was wrong". Learn the real entrance points over time (Uber computes "preferred access points" from where drivers actually stop)
- [ ] Metrics: % of addresses with a house number, median pin drift, courier calls per order, failed deliveries per address

## Sources

- Uber Engineering (2018): *Maps metrics computation*, which describes "preferred access points" computed from where drivers actually picked up and dropped off. The original URL `eng.uber.com/maps-metrics-computation/` now returns 404; summarised from search excerpts.
- Locus: [How good is your geocoder?](https://locus.sh/blogs/how-good-is-your-geocoder/)
- TomTom: [Last-mile delivery with the Premium Geocoding API](https://www.tomtom.com/newsroom/product-focus/last-mile-delivery-premium-geocoding-api/)
- Plus the sources listed in docs 01 and 02.
