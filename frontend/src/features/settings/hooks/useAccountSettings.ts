import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import type { AccountSettingsUpdate, SettingsFeedback, UserSettings } from '../interfaces/settings'
import { settingsService } from '../services/settingsService'

export function userSettingsQueryKey(userId: number | undefined) {
  return ['user-settings', userId] as const
}

export function useAccountSettings(readOnly = false) {
  const { session } = useAuth()
  const userId = session?.user.id
  const queryClient = useQueryClient()
  const [feedback, setFeedback] = useState<SettingsFeedback | null>(null)
  const query = useQuery({
    queryKey: userSettingsQueryKey(userId),
    queryFn: ({ signal }) => settingsService.getSettings(signal),
    enabled: !readOnly && userId !== undefined,
    staleTime: 5 * 60 * 1000,
  })
  const save = useMutation({
    mutationFn: settingsService.updateAccount,
    gcTime: 0,
    onSuccess: async (user, changes) => {
      if (changes.full_name === undefined) return
      const queryKey = userSettingsQueryKey(userId)
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<UserSettings>(
        queryKey,
        (current) => current && { ...current, full_name: user.full_name },
      )
    },
  })

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (readOnly || save.isPending || !query.data) return

    const form = event.currentTarget
    const values = new FormData(form)
    const name = String(values.get('full_name') ?? '').trim()

    if (name.length < 2) {
      setFeedback({ message: 'Enter a full name with at least two characters.', error: true })
      return
    }
    const changes: AccountSettingsUpdate = {}
    if (name !== query.data.full_name) changes.full_name = name
    if (changes.full_name === undefined) {
      setFeedback({ message: 'There are no changes to save.' })
      return
    }

    setFeedback(null)
    try {
      await save.mutateAsync(changes)
      form.reset()
      setFeedback({ message: 'Account settings saved.' })
    } catch (error) {
      setFeedback({
        message: error instanceof Error ? error.message : 'Unable to save account settings.',
        error: true,
      })
    } finally {
      save.reset()
    }
  }

  return {
    userId,
    settings: userId !== undefined ? query.data : undefined,
    loadError: query.error?.message ?? null,
    isLoading: query.isPending,
    isSaving: save.isPending,
    feedback,
    handleSubmit,
    clearFeedback: () => setFeedback(null),
    retry: () => void query.refetch(),
  }
}
