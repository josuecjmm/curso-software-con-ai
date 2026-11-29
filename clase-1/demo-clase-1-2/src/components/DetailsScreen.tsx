import { useState, type FormEvent, type ReactNode } from 'react'
import { RULES } from '../config'
import type { ReadyDraft } from '../lib/addressBook'
import {
  BUILDING_TYPES,
  DROPOFF_OPTIONS,
  LABELS,
  cityLine,
  streetLine,
} from '../lib/format'
import { checkDraft } from '../lib/validation'
import type {
  AddressDraft,
  AddressLabel,
  BuildingType,
  DropoffOption,
  PostalAddress,
  SavedAddress,
} from '../types'
import { Icon } from './Icon'
import { MapPreview } from './MapPreview'
import { TopBar } from './TopBar'

interface Props {
  draft: AddressDraft
  saved: SavedAddress[]
  onChange: (draft: AddressDraft) => void
  onBack: () => void
  onEditPin: () => void
  onChangeAddress: () => void
  onSave: (draft: ReadyDraft) => void
  onDelete?: () => void
}

const QUICK_NOTES = ['Call me when you arrive', "Don't ring the bell", 'Gate code: ', 'There is a lift']

export function DetailsScreen({ draft, saved, onChange, onBack, onEditPin, onChangeAddress, onSave, onDelete }: Props) {
  // Errors appear after the first save attempt; warnings are always visible.
  const [submitted, setSubmitted] = useState(false)
  const check = checkDraft(draft, saved)
  const err = (k: keyof typeof check.errors) => (submitted ? check.errors[k] : undefined)

  const set = <K extends keyof AddressDraft>(key: K, value: AddressDraft[K]) => onChange({ ...draft, [key]: value })
  const setPostal = (key: keyof PostalAddress, value: string) =>
    onChange({ ...draft, postal: { ...draft.postal, [key]: value } })

  const addNote = (note: string) => {
    const current = draft.instructions.trimEnd()
    const next = current ? `${current.replace(/[.,;]$/, '')}. ${note}` : note
    set('instructions', next.slice(0, RULES.instructionsMaxLength))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!check.ok || !draft.buildingType) {
      requestAnimationFrame(() =>
        document.querySelector('.field-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      )
      return
    }
    onSave({ ...draft, buildingType: draft.buildingType })
  }

  const slotOwner =
    draft.label !== 'other' ? saved.find((a) => a.id !== draft.id && a.label === draft.label) : undefined

  return (
    <div className="screen">
      <TopBar title={draft.id ? 'Edit address' : 'Address details'} onBack={onBack} />
      <form className="screen-body form" onSubmit={submit} noValidate>
        <MapPreview pin={draft.pin} onEdit={onEditPin} />

        {/* 1. Postal address (from the geocoder, user can correct) */}
        <section className="form-section">
          <div className="row">
            <Field label="Street" error={err('street')} grow>
              <input
                value={draft.postal.street}
                onChange={(e) => setPostal('street', e.target.value)}
                autoComplete="address-line1"
              />
            </Field>
            <Field label="Number" narrow>
              <input
                value={draft.postal.houseNumber}
                onChange={(e) => setPostal('houseNumber', e.target.value)}
                inputMode="text"
                className={draft.postal.houseNumber ? '' : 'is-missing'}
                placeholder="—"
              />
            </Field>
          </div>
          <div className="address-meta">
            <span className="muted">{cityLine(draft.postal) || draft.postal.country || 'City unknown'}</span>
            <button type="button" className="link-btn" onClick={onChangeAddress}>
              Change address
            </button>
          </div>
        </section>

        {/* 2. Building type drives which extra fields we ask (Glovo pattern) */}
        <section className="form-section">
          <h2 className="field-label">Type of place</h2>
          <div className="segmented" role="radiogroup" aria-label="Type of place">
            {(Object.keys(BUILDING_TYPES) as BuildingType[]).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={draft.buildingType === t}
                className={draft.buildingType === t ? 'is-on' : ''}
                onClick={() => set('buildingType', t)}
              >
                <span aria-hidden="true">{BUILDING_TYPES[t].icon}</span>
                {BUILDING_TYPES[t].text}
              </button>
            ))}
          </div>
          {err('buildingType') && <p className="field-error">{err('buildingType')}</p>}

          {draft.buildingType === 'apartment' && (
            <>
              <div className="row">
                <Field label="Floor">
                  <input value={draft.floor} onChange={(e) => set('floor', e.target.value)} placeholder="3" />
                </Field>
                <Field label="Door / Apt">
                  <input value={draft.door} onChange={(e) => set('door', e.target.value)} placeholder="B" />
                </Field>
              </div>
              {err('unit') && <p className="field-error">{err('unit')}</p>}
              <Field label="Building or block (optional)">
                <input
                  value={draft.buildingName}
                  onChange={(e) => set('buildingName', e.target.value)}
                  placeholder="Block 2, Torre Norte…"
                />
              </Field>
            </>
          )}
          {draft.buildingType === 'office' && (
            <div className="row">
              <Field label="Company or building" grow>
                <input
                  value={draft.buildingName}
                  onChange={(e) => set('buildingName', e.target.value)}
                  autoComplete="organization"
                />
              </Field>
              <Field label="Floor" narrow>
                <input value={draft.floor} onChange={(e) => set('floor', e.target.value)} />
              </Field>
            </div>
          )}
          {draft.buildingType === 'other' && (
            <Field label="Place name (optional)">
              <input
                value={draft.buildingName}
                onChange={(e) => set('buildingName', e.target.value)}
                placeholder="Hotel Sol, room 204 · Park entrance…"
              />
            </Field>
          )}
        </section>

        {/* 3. Drop-off preference (Uber Eats pattern) */}
        <section className="form-section">
          <h2 className="field-label">Drop-off</h2>
          {(['hand', 'leave'] as const).map((group) => (
            <div key={group} className="dropoff-group">
              <p className="muted small">{group === 'hand' ? 'Hand it to me' : 'Leave it'}</p>
              <div className="choice-list">
                {(Object.keys(DROPOFF_OPTIONS) as DropoffOption[])
                  .filter((o) => DROPOFF_OPTIONS[o].group === group)
                  .map((o) => (
                    <label key={o} className={`choice${draft.dropoff === o ? ' is-on' : ''}`}>
                      <input
                        type="radio"
                        name="dropoff"
                        checked={draft.dropoff === o}
                        onChange={() => set('dropoff', o)}
                      />
                      {DROPOFF_OPTIONS[o].text}
                    </label>
                  ))}
              </div>
            </div>
          ))}
        </section>

        {/* 4. Free-text notes for the courier */}
        <section className="form-section">
          <Field
            label="Instructions for the courier"
            error={err('instructions')}
            counter={`${draft.instructions.length}/${RULES.instructionsMaxLength}`}
          >
            <textarea
              rows={3}
              value={draft.instructions}
              onChange={(e) => set('instructions', e.target.value)}
              maxLength={RULES.instructionsMaxLength + 50}
              placeholder="e.g. Blue door next to the pharmacy. Ring 3B, the bell is broken so call me."
            />
          </Field>
          <div className="chips">
            {QUICK_NOTES.map((n) => (
              <button key={n} type="button" className="chip chip-btn" onClick={() => addNote(n)}>
                + {n.replace(/: $/, '')}
              </button>
            ))}
          </div>
        </section>

        {/* 5. Label */}
        <section className="form-section">
          <h2 className="field-label">Save as</h2>
          <div className="segmented segmented-3" role="radiogroup" aria-label="Label">
            {(Object.keys(LABELS) as AddressLabel[]).map((l) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={draft.label === l}
                className={draft.label === l ? 'is-on' : ''}
                onClick={() => set('label', l)}
              >
                <span aria-hidden="true">{LABELS[l].icon}</span>
                {LABELS[l].text}
              </button>
            ))}
          </div>
          {draft.label === 'other' && (
            <Field label="Name (optional)" error={err('customLabel')}>
              <input
                value={draft.customLabel}
                onChange={(e) => set('customLabel', e.target.value)}
                placeholder="Mom's place, Gym…"
                maxLength={RULES.customLabelMaxLength + 10}
              />
            </Field>
          )}
          {slotOwner && (
            <p className="muted small">
              {streetLine(slotOwner.postal)} is your {LABELS[draft.label].text.toLowerCase()} now. Saving will keep it
              as “Previous {LABELS[draft.label].text.toLowerCase()}”.
            </p>
          )}
        </section>

        {check.warnings.length > 0 && (
          <ul className="warnings">
            {check.warnings.map((w) => (
              <li key={w}>
                <Icon name="alert" size={16} /> {w}
              </li>
            ))}
          </ul>
        )}
        {err('form') && <p className="field-error">{err('form')}</p>}

        {onDelete && (
          <button type="button" className="btn btn-danger-ghost" onClick={onDelete}>
            <Icon name="trash" /> Delete address
          </button>
        )}

        <div className="sticky-cta">
          <button type="submit" className="btn btn-primary btn-block">
            {draft.id ? 'Save changes' : 'Save address'}
          </button>
        </div>
      </form>
    </div>
  )
}

interface FieldProps {
  label: string
  error?: string
  counter?: string
  grow?: boolean
  narrow?: boolean
  children: ReactNode
}

function Field({ label, error, counter, grow, narrow, children }: FieldProps) {
  return (
    <label className={`field${grow ? ' grow' : ''}${narrow ? ' narrow' : ''}${error ? ' has-error' : ''}`}>
      <span className="field-label">
        {label}
        {counter && <span className="counter">{counter}</span>}
      </span>
      {children}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
