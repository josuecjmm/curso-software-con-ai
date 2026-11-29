/**
 * Persistence seam. The POC keeps the address book in localStorage (this browser only).
 * In production, replace these two functions with calls to your API
 * (e.g. GET/PUT /me/addresses) and keep the rest of the app unchanged.
 */
import { EMPTY_BOOK, type AddressBook } from './addressBook'

const STORAGE_KEY = 'lucky-lantern:address-book:v1'

export function loadBook(): AddressBook {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_BOOK
    const parsed = JSON.parse(raw) as Partial<AddressBook>
    if (parsed?.version === 1 && Array.isArray(parsed.addresses)) {
      return { version: 1, selectedId: parsed.selectedId ?? null, addresses: parsed.addresses }
    }
  } catch {
    // Corrupt JSON or storage blocked (private mode): start empty.
  }
  return EMPTY_BOOK
}

export function saveBook(book: AddressBook): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(book))
  } catch {
    // Quota exceeded or storage blocked: the app keeps working in memory.
  }
}
