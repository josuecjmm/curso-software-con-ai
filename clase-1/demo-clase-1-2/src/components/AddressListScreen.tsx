import { RESTAURANT, RULES } from '../config'
import { checkDeliveryZone, formatDistance } from '../lib/geo'
import { DROPOFF_OPTIONS, LABELS, cityLine, displayLabel, streetLine, unitLine } from '../lib/format'
import type { SavedAddress } from '../types'
import { Icon } from './Icon'

interface Props {
  addresses: SavedAddress[]
  selected: SavedAddress | null
  canAdd: boolean
  onSelect: (id: string) => void
  onAdd: () => void
  onEdit: (a: SavedAddress) => void
  onCourier: (a: SavedAddress) => void
  onLoadDemo: () => void
  onClearAll: () => void
}

export function AddressListScreen(props: Props) {
  const { addresses, selected, canAdd, onSelect, onAdd, onEdit, onCourier } = props

  return (
    <div className="screen">
      <header className="brand">
        <span className="brand-logo" aria-hidden="true">🥡</span>
        <div>
          <p className="brand-name">{RESTAURANT.name}</p>
          <p className="brand-tagline">{RESTAURANT.tagline}</p>
        </div>
      </header>

      <main className="screen-body">
        {addresses.length === 0 ? (
          <EmptyState onAdd={onAdd} onLoadDemo={props.onLoadDemo} />
        ) : (
          <>
            <DeliverTo address={selected} />

            <h2 className="section-title">Saved addresses</h2>
            <ul className="address-list">
              {addresses.map((a) => (
                <li key={a.id}>
                  <AddressCard
                    address={a}
                    selected={a.id === selected?.id}
                    onSelect={() => onSelect(a.id)}
                    onEdit={() => onEdit(a)}
                    onCourier={() => onCourier(a)}
                  />
                </li>
              ))}
            </ul>

            {canAdd ? (
              <button type="button" className="add-btn" onClick={onAdd}>
                <Icon name="plus" /> Add new address
              </button>
            ) : (
              <p className="muted small center">
                You reached the limit of {RULES.maxSavedAddresses} saved addresses.
              </p>
            )}
          </>
        )}

        <footer className="list-footer">
          <p>Proof of concept · addresses are saved in this browser only (localStorage).</p>
          {addresses.length > 0 && (
            <button
              type="button"
              className="link-btn"
              onClick={() => window.confirm('Delete all saved addresses?') && props.onClearAll()}
            >
              Reset demo data
            </button>
          )}
        </footer>
      </main>
    </div>
  )
}

function DeliverTo({ address }: { address: SavedAddress | null }) {
  if (!address) {
    return <div className="deliver-to">Choose where we should deliver your order.</div>
  }
  const zone = checkDeliveryZone(address.pin)
  return (
    <div className={`deliver-to${zone.inZone ? '' : ' is-out'}`}>
      <p className="deliver-to-kicker">Your order goes to</p>
      <p className="deliver-to-address">
        {LABELS[address.label].icon} {streetLine(address.postal)}
        {unitLine(address) && <span className="muted"> · {unitLine(address)}</span>}
      </p>
      <p className="deliver-to-meta">
        {zone.inZone
          ? `${formatDistance(zone.distanceMeters)} from the kitchen · ~${etaMinutes(zone.distanceMeters)} min`
          : `Outside our delivery area (${formatDistance(zone.distanceMeters)} away)`}
      </p>
    </div>
  )
}

/** Toy ETA: 15 min to cook + ~4 min per km on a bike. */
function etaMinutes(meters: number) {
  const m = 15 + (meters / 1000) * 4
  return `${Math.round(m / 5) * 5}–${Math.round(m / 5) * 5 + 10}`
}

interface CardProps {
  address: SavedAddress
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onCourier: () => void
}

function AddressCard({ address: a, selected, onSelect, onEdit, onCourier }: CardProps) {
  const zone = checkDeliveryZone(a.pin)
  const unit = unitLine(a)
  return (
    <div className={`address-card${selected ? ' is-selected' : ''}`}>
      <button type="button" className="address-main" onClick={onSelect} aria-pressed={selected}>
        <span className="radio" aria-hidden="true" />
        <span className="address-icon" aria-hidden="true">
          {LABELS[a.label].icon}
        </span>
        <span className="address-text">
          <strong>{displayLabel(a)}</strong>
          <span>
            {streetLine(a.postal)}
            {cityLine(a.postal) && `, ${cityLine(a.postal)}`}
          </span>
          {unit && <span className="muted">{unit}</span>}
          <span className="chips">
            <span className="chip">{DROPOFF_OPTIONS[a.dropoff].text}</span>
            {!zone.inZone && <span className="chip chip-warn">Outside delivery area</span>}
          </span>
        </span>
      </button>
      <div className="address-actions">
        <button type="button" className="icon-btn" onClick={onEdit} aria-label={`Edit ${displayLabel(a)}`}>
          <Icon name="edit" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onCourier}
          aria-label={`Courier view for ${displayLabel(a)}`}
        >
          <Icon name="bike" />
        </button>
      </div>
    </div>
  )
}

function EmptyState({ onAdd, onLoadDemo }: { onAdd: () => void; onLoadDemo: () => void }) {
  return (
    <div className="empty">
      <div className="empty-art" aria-hidden="true">
        🥟
      </div>
      <h2>Where should we bring your dumplings?</h2>
      <p className="muted">
        Save your delivery addresses once, with the exact door and instructions, and reuse them on every order.
      </p>
      <button type="button" className="btn btn-primary" onClick={onAdd}>
        <Icon name="plus" /> Add your first address
      </button>
      <button type="button" className="btn btn-ghost" onClick={onLoadDemo}>
        Load 3 demo addresses
      </button>
    </div>
  )
}
