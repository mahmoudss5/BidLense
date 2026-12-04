import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { SidebarContent } from './SidebarContent'

interface MobileSidebarProps {
  isOpen: boolean
  onClose: () => void
  onHelp: () => void
}

export function MobileSidebar({ isOpen, onClose, onHelp }: MobileSidebarProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (isOpen) ref.current?.showModal()
    else ref.current?.close()
  }, [isOpen])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label="Navigation menu"
      className="m-0 h-svh max-h-svh w-72 max-w-[90vw] border-0 bg-white p-0 text-ink shadow-dialog backdrop:bg-overlay/45"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close navigation"
        className="absolute top-2 right-2 grid size-8 cursor-pointer place-items-center rounded-md text-muted hover:bg-surface"
      >
        <X size={18} aria-hidden="true" />
      </button>
      <SidebarContent
        onNavigate={onClose}
        onHelp={() => {
          onClose()
          onHelp()
        }}
      />
    </dialog>
  )
}
