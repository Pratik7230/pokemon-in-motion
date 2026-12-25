import { useLayoutEffect, useRef } from 'react'
import { copy } from '../data/copy.js'
import { CloseIcon } from './Icons.jsx'

/**
 * A native modal: the browser handles Escape, focus trapping and inertness.
 * `onShown` runs once it is open and may move the focus or the scroll.
 */
export function Sheet({ title, className = '', opener, onClose, onShown, children }) {
  const ref = useRef(null)
  const shown = useRef(onShown)

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    shown.current?.(dialog)
    return () => {
      dialog.close()
      opener?.focus({ preventScroll: true })
    }
  }, [opener])

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-labelledby="sheet-title"
      // Ignore a late close event from a dialog that has been shown again.
      onClose={(event) => !event.currentTarget.open && onClose()}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="sheet-body">
        {/* First, so opening focuses it and a tall sheet starts at the top. */}
        <button type="button" className="sheet-close" aria-label={copy.close} onClick={onClose}>
          <CloseIcon />
        </button>
        <h2 id="sheet-title" className="sheet-title">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
