import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { SettingsFeedback } from '../interfaces/settings'
import { settingsService } from '../services/settingsService'

export function useChangePassword(readOnly = false) {
  const [isOpen, setIsOpen] = useState(false)
  const [feedback, setFeedback] = useState<SettingsFeedback | null>(null)
  const save = useMutation({ mutationFn: settingsService.changePassword, gcTime: 0 })

  function close() {
    if (save.isPending) return
    setIsOpen(false)
    setFeedback(null)
    save.reset()
  }

  function toggle() {
    if (readOnly || save.isPending) return
    if (isOpen) close()
    else {
      setFeedback(null)
      setIsOpen(true)
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (readOnly || save.isPending) return
    const form = event.currentTarget
    const values = new FormData(form)
    const oldPassword = String(values.get('old_password') ?? '')
    const password = String(values.get('password') ?? '')
    const confirmation = String(values.get('confirm_password') ?? '')

    if (!oldPassword) {
      setFeedback({ message: 'Enter your old password.', error: true })
      return
    }
    if (password.length < 8 || password.length > 128) {
      setFeedback({ message: 'Use a new password between 8 and 128 characters.', error: true })
      return
    }
    if (password !== confirmation) {
      setFeedback({ message: 'The new passwords must match.', error: true })
      return
    }

    setFeedback(null)
    try {
      await save.mutateAsync({ old_password: oldPassword, password })
      form.reset()
      setIsOpen(false)
      setFeedback({ message: 'Password changed successfully.' })
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : 'Unable to change your password.',
        error: true,
      })
    } finally {
      save.reset()
    }
  }

  return { isOpen, isSaving: save.isPending, feedback, toggle, close, handleSubmit }
}
