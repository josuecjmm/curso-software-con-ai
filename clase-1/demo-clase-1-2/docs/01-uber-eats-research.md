# How Uber Eats handles delivery addresses

Research notes for the **Lucky Lantern** address POC (researched November 2026).

Each fact carries a confidence tag:

| Tag | Meaning |
|---|---|
| **[doc]** | Uber's own help center, developer docs or engineering blog |
| **[3p]** | Third-party guide or article |
| **[observed]** | Common in-app pattern, not confirmed in official docs. May vary by country and app version |

---

## 1. The customer flow

```
Home screen ──tap address──▶ Address sheet ──type──▶ Suggestions ──pick──▶ Address details ──save──▶ Checkout
                             (saved + recent)                              (map + "adjust pin",
                                                                            apt/floor, building,
                                                                            drop-off option,
                                                                            instructions, label)
```

1. The delivery address sits at the top of the home screen. Tapping it opens a sheet with a search field, saved places and recent addresses. **[observed]**
2. Typing shows autocomplete suggestions. **[observed]**
3. Picking a suggestion opens an *address details* screen with a small map. You can **adjust the pin** to the exact drop-off spot. **[observed]**
4. You add unit information (apartment / suite / floor), a building name, a **drop-off option** and free-text **instructions**. **[3p] [observed]**
5. Saving makes it the delivery address for the current order. **[observed]**

### Saved places **[doc]**

- *"You can save up to 2 addresses on your account so you can quickly select where you'd like your order delivered."* Those are the **Home** and **Work** slots.
- Edit path from the help center: **Account → profile → choose Home or Work → update the address or delivery options → "Save and continue"**.
- A second help article describes a different path (**Profile → Settings → SAVED PLACES → Home/Work → DONE**). The UI moves between versions.
- Neither article explains how to delete a saved place.

### Drop-off options and instructions

- Drivers see the customer's drop-off preference (for example *meet at door* or *leave at door*) in the Driver app. Customers *"may also provide more detailed delivery instructions for things like gate codes, apartment numbers or other notes"*. **[doc]** (Uber "delivering orders" tips page)
- Guides list the options **Leave at door**, **Meet at door** and **Meet outside**. The preference is chosen at checkout. **[3p]**
- One guide says you can attach a photo to the instructions. It also suggests putting entry notes in the *Apt/Suite/Unit* field of a saved address so they carry over to future orders. **[3p, unverified]**
- Drivers may accept or decline a request to change the drop-off address after ordering. **[doc]** So the address is effectively locked once the courier is on the way.

---

## 2. What Uber's delivery API reveals about the data model

**Uber Direct** is Uber's delivery-as-a-service API: merchants send orders that Uber couriers deliver. Its address rules show how Uber models a drop-off internally. **[doc]**

| Topic | Uber Direct rule |
|---|---|
| **Format** | Structured address *"highly recommended"*: `street_address` (array of lines), `city`, `state`, `zip_code`, `country`, sent JSON-encoded inside `dropoff_address`. |
| **Apartment / unit** | *"Ensure apartment or unit numbers are added as a separate value in the street address structure"*, e.g. `["1515 3rd St", "Apt. 5"]`. |
| **Coordinates** | *"It's recommended that any requests made to Uber contain a valid and accurate latitude and longitude"* (`dropoff_latitude`, `dropoff_longitude`). |
| **Geocoding always runs** | *"Uber always geocodes the provided dropoff address, even when dropoff latitude and longitude are included."* |
| **Sanity check** | If the lat/lng you send is **more than 1 km** from the geocoded address, Uber overwrites it with its own geocode (by default). |
| **Consistency** | Use the same address format for the quote and the delivery request. Mixing formats *"may lead to varied geocoding results"* and a "delivery location changed" error. |
| **Edit window** | Drop-off lat/lng is editable until *Pickup imminent*. `dropoff_notes` stays editable until *Dropoff started*. |
| **Courier proximity** | `courier_imminent = true` when the courier is *"within approximately 80 meters"*. |

Example payload in Uber Direct's shape. The POC generates this exact shape in the *Courier view*:

```json
{
  "dropoff_name": "Home",
  "dropoff_address": {
    "street_address": ["Gran Vía, 28", "Floor 2, Door A"],
    "city": "Madrid",
    "state": "Comunidad de Madrid",
    "zip_code": "28013",
    "country": "ES"
  },
  "dropoff_latitude": 40.42019,
  "dropoff_longitude": -3.70221,
  "dropoff_notes": "Leave the order at the door. Call me when you arrive"
}
```

---

## 3. Location accuracy: why the pin step exists

From Uber Engineering's *Beacon* post (Nov 2019): **[doc]**

- *"In some cases, the GNSS location can have errors of more than 100 meters."* Cities with tall buildings ("urban canyons") are the worst case.
- An error of about 10 m can put a location *"on the wrong side of the street"*.
- *"Inaccurate pickup and dropoff locations can result in poor estimated times of arrival."*

So neither a single GPS fix nor a raw geocoder result is a reliable drop-off point. The user has to **confirm the pin**, and the system should **compare the pin with the geocoded address** (Uber's 1 km rule).

---

## 4. Takeaways applied in the POC

| Uber pattern | POC implementation |
|---|---|
| Postal address and drop-off point are separate things | `postal` (text) and `pin` (lat/lng) are separate fields; the pin is the courier's source of truth |
| Unit / apartment in its own field | `floor`, `door`, `buildingName` fields, sent as a separate `street_address` line |
| Always send lat/lng | Every saved address has a `pin` |
| Pin vs geocode sanity check (1 km) | Warning when the pin drifts more than 150 m from the geocoded point (`RULES.pinDriftWarnMeters`) |
| Drop-off preference + free-text notes | `dropoff` enum (5 options, "hand it to me" / "leave it") + `instructions` (max 250 chars) |
| Home / Work saved places | Home and Work are unique slots. Unlike Uber, extra "Other" addresses are allowed (up to 10) |

---

## Sources

- Uber Help: [Updating saved addresses](https://help.uber.com/en/ubereats/restaurants/article/updating-saved-addresses?nodeId=1ee5e186-5516-4b56-a187-7ad34e0de70e)
- Uber Help: [Updating saved places](https://help.uber.com/en/ubereats/stores/article/updating-saved-places?nodeId=394556f6-fdc0-4f52-90a9-ccf6164876ea)
- Uber: [Tips for delivering orders](https://www.uber.com/gb/en/deliver/basics/tips-for-success/delivering-orders) (what drivers see)
- Uber Developers: [Uber Direct geocoding guide](https://developer.uber.com/docs/deliveries/guides/geocoding) and [Uber Direct FAQ](https://developer.uber.com/docs/deliveries/faq)
- Uber Engineering: [Beacon: improving pickups with better location accuracy](https://www.uber.com/blog/beacon-improving-pickups-with-better-location-accuracy)
- Ridesharing Driver: [The user's guide to Uber Eats](https://www.ridesharingdriver.com/uber-eats-order-cancel-tip/) (drop-off options) **[3p]**
- Smart Home Starter: [How to add delivery instructions on Uber Eats](https://smarthomestarter.com/how-to-add-delivery-instructions-on-uber-eats/) **[3p]**
