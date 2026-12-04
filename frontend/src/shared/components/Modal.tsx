import { X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import type { PropsWithChildren } from 'react'

interface ModalProps extends PropsWithChildren {
  isOpen: boolean
  title: string
  onClose: () => void
}

export function Modal({ isOpen, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  useEffect(() => {
    if (isOpen) ref.current?.showModal()
    else ref.current?.close()
  }, [isOpen])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={headingId}
      className="m-auto max-h-[85svh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-white p-6 text-ink shadow-dialog backdrop:bg-overlay/45 sm:p-8"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={headingId} className="text-xl font-semibold tracking-tight">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus"
        >
          <X size={19} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
