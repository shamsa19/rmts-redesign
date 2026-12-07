import { createContext, useContext, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Bottom sheets (Project 2 design: booking confirmation, pairing failure).
 * The sheet is drawn over the whole phone screen, not inside the scrolling content,
 * so it is always visible however far the screen behind it is scrolled.
 */
const HostContext = createContext<HTMLElement | null>(null)

/** Wraps the app screen and provides the layer that sheets are drawn into. */
export function SheetLayer({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  return (
    <HostContext.Provider value={host}>
      {children}
      <div ref={setHost} className="sheet-host" />
    </HostContext.Provider>
  )
}

export function Sheet({
  children,
  label,
  grabber = false,
  onDismiss,
}: {
  children: ReactNode
  /** Accessible name of the dialog */
  label: string
  grabber?: boolean
  /** Called when the dimmed area behind the sheet is tapped. Omit to keep the sheet open. */
  onDismiss?: () => void
}) {
  const host = useContext(HostContext)
  if (!host) return null
  return createPortal(
    <div className="sheet-backdrop" onClick={onDismiss}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        {grabber && <div className="sheet-grabber" aria-hidden="true" />}
        {children}
      </div>
    </div>,
    host,
  )
}
