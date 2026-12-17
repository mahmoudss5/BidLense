import { TriangleAlert } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import type { ManagedUser } from '../interfaces/userManagement'

interface DeleteUserDialogProps {
  user: ManagedUser | null
  isDeleting?: boolean
  error?: string | null
  onConfirm?: (user: ManagedUser) => void
  onClose: () => void
}

export function DeleteUserDialog({
  user,
  isDeleting = false,
  error = null,
  onConfirm,
  onClose,
}: DeleteUserDialogProps) {
  return (
    <Modal isOpen={user !== null} title="Delete user" onClose={onClose}>
      {user && (
        <>
          <div className="flex items-start gap-3 rounded-lg border border-danger-border bg-danger-soft p-4">
            <TriangleAlert size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
            <p className="text-sm leading-6 text-danger">
              This permanently removes <strong>{user.full_name}</strong> ({user.email}). This action
              cannot be undone.
            </p>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-danger">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={onClose} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => onConfirm?.(user)}
              disabled={!onConfirm}
              isLoading={isDeleting}
            >
              Delete user
            </Button>
          </div>
        </>
      )}
    </Modal>
  )
}
