import { useCallback, useState, type ReactNode } from 'react'
import { RESTAURANT } from './config'
import { useAddressBook } from './hooks/useAddressBook'
import { useScreenStack } from './hooks/useScreenStack'
import { EMPTY_POSTAL, canAddMore, newDraft, type ReadyDraft } from './lib/addressBook'
import { displayLabel } from './lib/format'
import type { GpsFix } from './lib/geo'
import type { AddressDraft, GeoResult, SavedAddress } from './types'
import { AddressListScreen } from './components/AddressListScreen'
import { CourierScreen } from './components/CourierScreen'
import { DetailsScreen } from './components/DetailsScreen'
import { PinScreen, type PinMode } from './components/PinScreen'
import { SearchScreen } from './components/SearchScreen'

/**
 * Flow (same shape as Uber Eats / Glovo):
 *   list → search (text | GPS | map) → pin (confirm exact entrance) → details (unit, drop-off, notes, label) → list
 * `base` / `draft` carry the address being edited through the steps.
 */
type Screen =
  | { name: 'list' }
  | { name: 'search'; base: AddressDraft | null }
  | { name: 'pin'; draft: AddressDraft; mode: PinMode; accuracy?: number }
  | { name: 'details'; draft: AddressDraft }
  | { name: 'courier'; id: string }

export default function App() {
  const store = useAddressBook()
  const nav = useScreenStack<Screen>({ name: 'list' })
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)

  const flash = useCallback((text: string) => {
    const id = Date.now()
    setToast({ id, text })
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2500)
  }, [])

  // Step 1 → 2: build a draft from whatever the user chose, keeping details if editing.
  const startPin = (base: AddressDraft | null, geo: Pick<AddressDraft, 'pin' | 'postal' | 'source' | 'geocodedPoint'>, mode: PinMode, accuracy?: number) => {
    const draft = base ? { ...base, ...geo } : newDraft(store.book, geo)
    nav.push({ name: 'pin', draft, mode, accuracy })
  }
  const pickResult = (base: AddressDraft | null, r: GeoResult) =>
    startPin(
      base,
      { pin: r.point, postal: r.postal, geocodedPoint: r.point, source: 'search' },
      // A full address only needs the pin fine-tuned; a bare street needs the pin to find the number.
      r.postal.houseNumber ? 'refine' : 'follow',
    )
  const pickGps = (base: AddressDraft | null, fix: GpsFix) =>
    startPin(base, { pin: fix.point, postal: EMPTY_POSTAL, geocodedPoint: null, source: 'gps' }, 'follow', fix.accuracyMeters)
  const pickOnMap = (base: AddressDraft | null) =>
    startPin(
      base,
      { pin: base?.pin ?? RESTAURANT.location, postal: EMPTY_POSTAL, geocodedPoint: null, source: 'map' },
      'follow',
    )

  // Step 2 → 3: back to the form if we came from it, otherwise open it.
  const confirmPin = (screen: Extract<Screen, { name: 'pin' }>, draft: AddressDraft) => {
    if (nav.has('details')) {
      nav.popTo('details', (s) => (s.name === 'details' ? { ...s, draft } : s))
    } else {
      nav.replaceTop({ ...screen, draft, mode: 'refine' })
      nav.push({ name: 'details', draft })
    }
  }

  const save = (draft: ReadyDraft) => {
    store.save(draft)
    nav.popTo('list')
    flash(draft.id ? 'Address updated' : `Saved as ${displayLabel(draft)}`)
  }

  const remove = (a: AddressDraft) => {
    if (!a.id || !window.confirm(`Delete "${displayLabel(a)}"?`)) return
    store.remove(a.id)
    nav.popTo('list')
    flash('Address deleted')
  }

  const screen = nav.screen
  let content: ReactNode

  switch (screen.name) {
    case 'list':
      content = (
        <AddressListScreen
          addresses={store.addresses}
          selected={store.selected}
          canAdd={canAddMore(store.book)}
          onSelect={store.select}
          onAdd={() => nav.push({ name: 'search', base: null })}
          onEdit={(a: SavedAddress) => nav.push({ name: 'details', draft: { ...a } })}
          onCourier={(a) => nav.push({ name: 'courier', id: a.id })}
          onLoadDemo={() => {
            store.loadDemo()
            flash('Demo addresses loaded')
          }}
          onClearAll={store.clearAll}
        />
      )
      break
    case 'search':
      content = (
        <SearchScreen
          title={screen.base ? 'Change address' : 'Add address'}
          onBack={nav.back}
          onPick={(r) => pickResult(screen.base, r)}
          onGps={(fix) => pickGps(screen.base, fix)}
          onMap={() => pickOnMap(screen.base)}
        />
      )
      break
    case 'pin':
      content = (
        <PinScreen
          draft={screen.draft}
          mode={screen.mode}
          accuracy={screen.accuracy}
          onBack={nav.back}
          onConfirm={(draft) => confirmPin(screen, draft)}
        />
      )
      break
    case 'details':
      content = (
        <DetailsScreen
          draft={screen.draft}
          saved={store.addresses}
          onChange={(draft) => nav.replaceTop({ name: 'details', draft })}
          onBack={nav.back}
          onEditPin={() => nav.push({ name: 'pin', draft: screen.draft, mode: 'refine' })}
          onChangeAddress={() => nav.push({ name: 'search', base: screen.draft })}
          onSave={save}
          onDelete={screen.draft.id ? () => remove(screen.draft) : undefined}
        />
      )
      break
    case 'courier': {
      const address = store.addresses.find((a) => a.id === screen.id)
      content = address ? <CourierScreen address={address} onBack={nav.back} /> : null
      break
    }
  }

  return (
    <div className="app">
      {content}
      {toast && (
        <div key={toast.id} className="toast" role="status">
          {toast.text}
        </div>
      )}
    </div>
  )
}
