import { RESTAURANT, RULES } from '../config'
import type { AddressDraft, SavedAddress } from '../types'
import { checkDeliveryZone, distanceMeters, formatDistance, type ZoneCheck } from './geo'
import { displayLabel } from './format'

export type FieldKey = 'street' | 'buildingType' | 'unit' | 'instructions' | 'customLabel' | 'form'

export interface DraftCheck {
  /** Blocking problems, keyed by the field they belong to. */
  errors: Partial<Record<FieldKey, string>>
  /** Non-blocking hints. Apps like Uber/Glovo nudge rather than block whenever they can. */
  warnings: string[]
  zone: ZoneCheck
  ok: boolean
}

export function checkDraft(d: AddressDraft, saved: SavedAddress[]): DraftCheck {
  const errors: DraftCheck['errors'] = {}
  const warnings: string[] = []
  const zone = checkDeliveryZone(d.pin)

  if (!d.postal.street.trim()) errors.street = 'Add the street name.'
  if (!d.buildingType) errors.buildingType = 'Choose the type of place so the courier knows what to expect.'
  if (d.buildingType === 'apartment' && !d.floor.trim() && !d.door.trim()) {
    errors.unit = 'Add the floor or door so the courier can find your flat.'
  }
  if (d.instructions.length > RULES.instructionsMaxLength) {
    errors.instructions = `Keep it under ${RULES.instructionsMaxLength} characters.`
  }
  if (d.label === 'other' && d.customLabel.length > RULES.customLabelMaxLength) {
    errors.customLabel = `Keep it under ${RULES.customLabelMaxLength} characters.`
  }
  if (!d.id && saved.length >= RULES.maxSavedAddresses) {
    errors.form = `You can save up to ${RULES.maxSavedAddresses} addresses. Delete one first.`
  }

  if (!d.postal.houseNumber.trim()) {
    warnings.push('No street number. If the building has one, add it: it is the first thing couriers look for.')
  }
  if (d.buildingType === 'office' && !d.buildingName.trim()) {
    warnings.push('Add the company or building name: receptions need it.')
  }
  if (d.geocodedPoint) {
    const drift = distanceMeters(d.pin, d.geocodedPoint)
    if (drift > RULES.pinDriftWarnMeters) {
      warnings.push(
        `The pin is ${formatDistance(drift)} from where the map places this address. Couriers will go to the pin.`,
      )
    }
  }
  if (!zone.inZone) {
    warnings.push(
      `Outside ${RESTAURANT.name}'s delivery area (${formatDistance(zone.distanceMeters)} away, max ${RESTAURANT.deliveryRadiusKm} km). You can save it, but we can't deliver there yet.`,
    )
  }
  const duplicate = saved.find(
    (a) =>
      a.id !== d.id &&
      distanceMeters(a.pin, d.pin) <= RULES.duplicateMeters &&
      a.floor.trim().toLowerCase() === d.floor.trim().toLowerCase() &&
      a.door.trim().toLowerCase() === d.door.trim().toLowerCase(),
  )
  if (duplicate) warnings.push(`You already saved this place as "${displayLabel(duplicate)}".`)

  return { errors, warnings, zone, ok: Object.keys(errors).length === 0 }
}
