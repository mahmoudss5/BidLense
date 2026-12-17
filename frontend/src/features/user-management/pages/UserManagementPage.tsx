import { RefreshCw, UserPlus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { useAuth } from '../../auth/hooks/useAuth'
import { DeleteUserDialog } from '../components/DeleteUserDialog'
import { UserFilters } from '../components/UserFilters'
import { UserFormDialog } from '../components/UserFormDialog'
import { UserPagination } from '../components/UserPagination'
import { UserStatsCards } from '../components/UserStatsCards'
import { UsersTable } from '../components/UsersTable'
import { defaultUserFilters } from '../config/userManagement'
import { useUserMutations } from '../hooks/useUserMutations'
import { useUserStats } from '../hooks/useUserStats'
import { useUsers } from '../hooks/useUsers'
import type { ManagedUser, UserFilterValues, UserFormValues } from '../interfaces/userManagement'
import { buildUserUpdate, toCreatePayload } from '../utils/userPayload'

type FormState = { mode: 'create' } | { mode: 'edit'; user: ManagedUser } | null

export function UserManagementPage() {
  const { session } = useAuth()
  const list = useUsers()
  const userStats = useUserStats()
  const { create, update, toggleStatus, remove } = useUserMutations()

  const [draftFilters, setDraftFilters] = useState<UserFilterValues>(defaultUserFilters)
  const [formState, setFormState] = useState<FormState>(null)
  const [userToDelete, setUserToDelete] = useState<ManagedUser | null>(null)

  const isRefreshing = list.isFetching || userStats.isFetching
  const formMutation = formState?.mode === 'edit' ? update : create

  function applyFilters(filters: UserFilterValues) {
    list.updateFilters({
      search: filters.search.trim() || undefined,
      role: filters.role || undefined,
      is_active: filters.status ? filters.status === 'active' : undefined,
      added_by: filters.added_by.trim() || undefined,
    })
  }

  function resetFilters() {
    if (list.isFetching) return
    setDraftFilters(defaultUserFilters)
    applyFilters(defaultUserFilters)
  }

  function refresh() {
    void list.refetch()
    void userStats.refetch()
  }

  function openForm(state: FormState) {
    create.reset()
    update.reset()
    setFormState(state)
  }

  function closeForm() {
    create.reset()
    update.reset()
    setFormState(null)
  }

  function openDelete(user: ManagedUser) {
    remove.reset()
    setUserToDelete(user)
  }

  function closeDelete() {
    remove.reset()
    setUserToDelete(null)
  }

  async function saveUser(values: UserFormValues) {
    if (!formState || formMutation.isPending) return
    try {
      if (formState.mode === 'create') {
        await create.mutateAsync(toCreatePayload(values))
      } else {
        const changes = buildUserUpdate(formState.user, values)
        if (Object.keys(changes).length) {
          await update.mutateAsync({ id: formState.user.id, changes })
        }
      }
      closeForm()
    } catch {
      // The dialog shows the error from the mutation.
    }
  }

  async function changeStatus(user: ManagedUser) {
    if (toggleStatus.isPending) return
    try {
      await toggleStatus.mutateAsync({ id: user.id, is_active: !user.is_active })
    } catch {
      // The alert above the table shows the error from the mutation.
    }
  }

  async function deleteUser(user: ManagedUser) {
    if (remove.isPending) return
    try {
      await remove.mutateAsync(user.id)
      // Deleting the last row of a page would otherwise leave the table on an empty page.
      if (list.users.length === 1 && list.params.skip > 0) {
        list.changePage(Math.max(0, list.params.skip - list.params.limit))
      }
      closeDelete()
    } catch {
      // The dialog shows the error from the mutation.
    }
  }

  return (
    <>
      <header className="mb-7 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">User management</h1>
          <p className="mt-1.5 text-base text-muted">
            Add teammates, manage roles and control who can access your workspace.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            className="min-h-10"
            onClick={refresh}
            isLoading={isRefreshing}
          >
            {!isRefreshing && <RefreshCw size={17} aria-hidden="true" />}
            Refresh
          </Button>
          <Button size="sm" className="min-h-10" onClick={() => openForm({ mode: 'create' })}>
            <UserPlus size={17} aria-hidden="true" />
            Add user
          </Button>
        </div>
      </header>

      <UserStatsCards stats={userStats.stats} isLoading={userStats.isLoading} />

      <UserFilters
        values={draftFilters}
        onChange={(changes) => setDraftFilters((current) => ({ ...current, ...changes }))}
        onApply={applyFilters}
        onReset={resetFilters}
        disabled={list.isFetching}
      />

      {toggleStatus.error && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-danger-border bg-danger-soft p-4 text-sm text-danger"
        >
          <p>{toggleStatus.error.message}</p>
          <button
            type="button"
            onClick={() => toggleStatus.reset()}
            aria-label="Dismiss error"
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded hover:bg-danger/10 focus-visible:outline-2 focus-visible:outline-focus"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <section
        aria-labelledby="users-heading"
        className="min-w-0 overflow-hidden rounded-lg border border-border/70 bg-white"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="users-heading" className="text-lg font-semibold tracking-tight">
              All users
            </h2>
            <span className="border-l border-border pl-3 text-sm text-muted">
              {list.users.length} {list.users.length === 1 ? 'user' : 'users'} on this page
            </span>
          </div>
        </header>
        <UsersTable
          users={list.users}
          currentUserId={session?.user.id}
          isLoading={list.isLoading}
          error={list.error}
          onRetry={() => void list.refetch()}
          onResetFilters={resetFilters}
          onAddUser={() => openForm({ mode: 'create' })}
          onEdit={(user) => openForm({ mode: 'edit', user })}
          onToggleStatus={(user) => void changeStatus(user)}
          onDelete={openDelete}
        />
        <UserPagination
          count={list.users.length}
          skip={list.params.skip}
          limit={list.params.limit}
          onPageChange={list.changePage}
          onLimitChange={list.changeLimit}
          isLoading={list.isFetching}
        />
      </section>

      <UserFormDialog
        isOpen={formState !== null}
        user={formState?.mode === 'edit' ? formState.user : null}
        isSaving={formMutation.isPending}
        error={formMutation.error?.message ?? null}
        onSubmit={(values) => void saveUser(values)}
        onClose={closeForm}
      />
      <DeleteUserDialog
        user={userToDelete}
        isDeleting={remove.isPending}
        error={remove.error?.message ?? null}
        onConfirm={(user) => void deleteUser(user)}
        onClose={closeDelete}
      />
    </>
  )
}
