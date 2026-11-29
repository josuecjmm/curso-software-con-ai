import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  EMPTY_BOOK,
  removeAddress,
  selectAddress,
  sortAddresses,
  upsertAddress,
  type AddressBook,
  type ReadyDraft,
} from '../lib/addressBook'
import { demoBook } from '../lib/demoData'
import { loadBook, saveBook } from '../lib/storage'

export function useAddressBook() {
  const [book, setBook] = useState<AddressBook>(loadBook)

  useEffect(() => saveBook(book), [book])

  const addresses = useMemo(() => sortAddresses(book.addresses), [book.addresses])
  const selected = addresses.find((a) => a.id === book.selectedId) ?? null

  const save = useCallback((draft: ReadyDraft) => {
    setBook((b) => upsertAddress(b, draft).book)
  }, [])
  const remove = useCallback((id: string) => setBook((b) => removeAddress(b, id)), [])
  const select = useCallback((id: string) => setBook((b) => selectAddress(b, id)), [])
  const loadDemo = useCallback(() => setBook(demoBook()), [])
  const clearAll = useCallback(() => setBook(EMPTY_BOOK), [])

  return { book, addresses, selected, save, remove, select, loadDemo, clearAll }
}
