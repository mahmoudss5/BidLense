import { useEffect, useId, useRef } from 'react'
import { Button } from '../../../shared/components/Button'

interface LoginHelpDialogProps {
  isOpen: boolean
  onClose: () => void
}

export function LoginHelpDialog({ isOpen, onClose }: LoginHelpDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useEffect(() => {
    if (isOpen) dialog.current?.showModal()
    else dialog.current?.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialog}
      className="m-auto w-[calc(100%-2rem)] max-w-[29rem] rounded-[0.875rem] border border-border bg-white p-8 text-ink shadow-dialog backdrop:bg-overlay/45"
      aria-labelledby={headingId}
      onClose={onClose}
    >
      <h2 className="mb-4 text-[1.375rem] font-bold tracking-[-0.03rem]" id={headingId}>
        A little help signing in
      </h2>
      <p className="mb-4 text-[0.9375rem] leading-[1.7] text-muted">
        Use the email address and password provided by your workspace administrator.
      </p>
      <p className="mb-4 text-[0.9375rem] leading-[1.7] text-muted">
        Need access, a password reset, or help with an inactive account? Contact your team’s
        administrator. BidLens accounts are managed by your organization.
      </p>
      <Button className="mt-2 w-full" onClick={onClose}>
        Got it
      </Button>
    </dialog>
  )
}
