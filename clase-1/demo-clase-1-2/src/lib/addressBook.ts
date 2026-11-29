/**
 * Business rules for the address book, as pure functions (easy to test, easy to move to a backend).
 */
import { RULES } from '../config'
import type { AddressDraft, AddressLabel, BuildingType, PostalAddress, SavedAddress } from '../types'
import { LABELS } from './format'

export interface AddressBook {
  version: 1
  /** The address the next order goes to. */
  selectedId: string | null
  addresses: SavedAddress[]
}

export const EMPTY_BOOK: AddressBook = { version: 1, selectedId: null, addresses: [] }

/** A draft that passed validation. */
export type ReadyDraft = AddressDraft & { buildingType: BuildingType }

const LABEL_ORDER: Record<AddressLabel, number> = { home: 0, work: 1, other: 2 }

/** Home, Work, then the rest by creation date. Stable, so cards don't jump when you select one. */
export function sortAddresses(list: SavedAddress[]): SavedAddress[] {
  return [...list].sort(
    (a, b) => LABEL_ORDER[a.label] - LABEL_ORDER[b.label] || a.createdAt.localeCompare(b.createdAt),
  )
}

export function canAddMore(book: AddressBook): boolean {
  return book.addresses.length < RULES.maxSavedAddresses
}

/** crypto.randomUUID only exists in secure contexts; phones on http://192.168.x.x are not. */
function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export const EMPTY_POSTAL: PostalAddress = {
  street: '',
  houseNumber: '',
  postcode: '',
  district: '',
  city: '',
  state: '',
  country: '',
  countryCode: '',
}

export function newDraft(
  book: AddressBook,
  base: Pick<AddressDraft, 'pin' | 'postal' | 'source' | 'geocodedPoint'>,
): AddressDraft {
  const hasHome = book.addresses.some((a) => a.label === 'home')
  return {
    label: hasHome ? 'other' : 'home',
    customLabel: '',
    buildingType: null,
    floor: '',
    door: '',
    buildingName: '',
    dropoff: 'meet_at_door',
    instructions: '',
    ...base,
  }
}

export function upsertAddress(
  book: AddressBook,
  draft: ReadyDraft,
  now = new Date(),
): { book: AddressBook; saved: SavedAddress } {
  const ts = now.toISOString()
  const existing = draft.id ? book.addresses.find((a) => a.id === draft.id) : undefined

  const saved: SavedAddress = {
    ...draft,
    id: existing?.id ?? newId(),
    customLabel: draft.label === 'other' ? draft.customLabel.trim() : '',
    postal: {
      ...draft.postal,
      street: draft.postal.street.trim(),
      houseNumber: draft.postal.houseNumber.trim(),
    },
    floor: draft.floor.trim(),
    door: draft.door.trim(),
    buildingName: draft.buildingName.trim(),
    instructions: draft.instructions.trim(),
    createdAt: existing?.createdAt ?? ts,
    updatedAt: ts,
    lastUsedAt: existing ? existing.lastUsedAt : ts,
  }

  let addresses = existing
    ? book.addresses.map((a) => (a.id === saved.id ? saved : a))
    : [...book.addresses, saved]

  // Home and Work are single slots (like Uber Eats' saved places): the previous one becomes "Other".
  if (saved.label !== 'other') {
    const slot = LABELS[saved.label].text.toLowerCase()
    addresses = addresses.map((a) =>
      a.id !== saved.id && a.label === saved.label
        ? { ...a, label: 'other', customLabel: a.customLabel || `Previous ${slot}`, updatedAt: ts }
        : a,
    )
  }

  // A newly added address becomes the delivery address right away (what you expect at checkout).
  const selectedId = existing ? (book.selectedId ?? saved.id) : saved.id
  return { book: { ...book, addresses, selectedId }, saved }
}

export function removeAddress(book: AddressBook, id: string): AddressBook {
  const addresses = book.addresses.filter((a) => a.id !== id)
  const selectedId =
    book.selectedId === id ? (sortAddresses(addresses)[0]?.id ?? null) : book.selectedId
  return { ...book, addresses, selectedId }
}

export function selectAddress(book: AddressBook, id: string, now = new Date()): AddressBook {
  return {
    ...book,
    selectedId: id,
    addresses: book.addresses.map((a) => (a.id === id ? { ...a, lastUsedAt: now.toISOString() } : a)),
  }
}
