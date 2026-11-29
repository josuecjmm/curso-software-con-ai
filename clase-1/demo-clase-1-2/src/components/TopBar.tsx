import type { ReactNode } from 'react'
import { Icon } from './Icon'

interface Props {
  title: string
  onBack?: () => void
  right?: ReactNode
}

export function TopBar({ title, onBack, right }: Props) {
  return (
    <header className="topbar">
      {onBack ? (
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
          <Icon name="back" size={24} />
        </button>
      ) : (
        <span className="topbar-spacer" />
      )}
      <h1 className="topbar-title">{title}</h1>
      {right ?? <span className="topbar-spacer" />}
    </header>
  )
}
