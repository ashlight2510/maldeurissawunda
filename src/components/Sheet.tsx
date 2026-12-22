import { useEffect, useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useBack } from '../lib/back'

/** Bottom sheet / dialog. Without `onClose` the user has to pick one of its actions. */
export function Sheet({
  title,
  onClose,
  children,
}: {
  title: string
  onClose?: () => void
  children: ReactNode
}) {
  const id = useId()
  useBack(() => onClose?.())
  useEffect(() => {
    document.getElementById(id)?.focus()
  }, [id])
  return createPortal(
    <div className="sheet">
      <div className="sheet__shade" onClick={onClose} />
      <div className="sheet__body" role="dialog" aria-modal="true" aria-labelledby={id}>
        <h2 id={id} tabIndex={-1}>
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  )
}
