import type {
  AddressFields,
  AddressLabel,
  BuildingType,
  DropoffOption,
  PostalAddress,
} from '../types'

/**
 * Countries that write the house number before the street ("10 Downing St").
 * A production app should use a real formatter (Google libaddressinput, @fragaria/address-formatter).
 */
const NUMBER_FIRST = new Set(['US', 'CA', 'GB', 'IE', 'AU', 'NZ', 'FR', 'ZA', 'IN', 'PH', 'SG', 'MY'])
/** Countries that put a comma between street and number ("Calle Mayor, 10"). */
const COMMA_BEFORE_NUMBER = new Set(['ES', 'IT'])

export function streetLine(p: Pick<PostalAddress, 'street' | 'houseNumber' | 'countryCode'>): string {
  const street = p.street.trim()
  const number = p.houseNumber.trim()
  if (!number) return street
  if (!street) return number
  if (NUMBER_FIRST.has(p.countryCode)) return `${number} ${street}`
  if (COMMA_BEFORE_NUMBER.has(p.countryCode)) return `${street}, ${number}`
  return `${street} ${number}`
}

export function cityLine(p: PostalAddress): string {
  return [p.postcode, p.city].filter(Boolean).join(' ')
}

/** "Floor 3 · Door B · Torre Norte" */
export function unitLine(a: Pick<AddressFields, 'floor' | 'door' | 'buildingName'>): string {
  return [
    a.floor && `Floor ${a.floor}`,
    a.door && `Door ${a.door}`,
    a.buildingName,
  ]
    .filter(Boolean)
    .join(' · ')
}

export const LABELS: Record<AddressLabel, { text: string; icon: string }> = {
  home: { text: 'Home', icon: '🏠' },
  work: { text: 'Work', icon: '💼' },
  other: { text: 'Other', icon: '📍' },
}

export function displayLabel(a: Pick<AddressFields, 'label' | 'customLabel' | 'postal'>): string {
  if (a.label === 'other') return a.customLabel.trim() || streetLine(a.postal) || 'Saved address'
  return LABELS[a.label].text
}

export const BUILDING_TYPES: Record<BuildingType, { text: string; icon: string }> = {
  house: { text: 'House', icon: '🏡' },
  apartment: { text: 'Apartment', icon: '🏢' },
  office: { text: 'Office', icon: '🏬' },
  other: { text: 'Other', icon: '📌' },
}

export const DROPOFF_OPTIONS: Record<
  DropoffOption,
  { text: string; group: 'hand' | 'leave'; courierText: string }
> = {
  meet_at_door: { text: 'Meet at my door', group: 'hand', courierText: 'Hand it to the customer at their door' },
  meet_outside: { text: 'Meet outside', group: 'hand', courierText: 'Customer will meet you outside' },
  meet_in_lobby: { text: 'Meet in the lobby', group: 'hand', courierText: 'Customer will meet you in the lobby' },
  leave_at_door: { text: 'Leave at my door', group: 'leave', courierText: 'Leave the order at the door' },
  leave_at_reception: { text: 'Leave at reception', group: 'leave', courierText: 'Leave the order at reception / concierge' },
}
