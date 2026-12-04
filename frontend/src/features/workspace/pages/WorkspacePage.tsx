import { useAuth } from '../../auth/hooks/useAuth'
import { BrandLogo } from '../../../shared/components/BrandLogo'
import { Button } from '../../../shared/components/Button'

export function WorkspacePage() {
  const { session, signOut } = useAuth()
  if (!session) return null
  const { user } = session

  return (
    <main className="min-h-svh bg-surface px-[clamp(1.5rem,5vw,5rem)] py-10">
      <header className="flex items-center justify-between gap-6">
        <BrandLogo />
        <Button variant="secondary" onClick={signOut}>
          Sign out
        </Button>
      </header>
      <section className="mx-auto mt-[15vh] max-w-168 rounded-2xl border border-border bg-white p-[clamp(1.5rem,4vw,3rem)]">
        <p className="mb-4 text-[0.8125rem] font-[650] tracking-[0.06em] text-primary uppercase">
          Your BidLens workspace
        </p>
        <h1 className="mb-4 text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-bold tracking-[-0.05rem] wrap-anywhere">
          Welcome, {user.full_name}.
        </h1>
        <p className="leading-[1.7] text-muted">
          You’re signed in. Your account is ready for the next step.
        </p>
        <dl className="mt-8 grid gap-4 border-t border-border pt-6">
          <div className="flex flex-wrap justify-between gap-4">
            <dt className="text-sm text-muted">Email address</dt>
            <dd className="text-[0.9375rem] font-[550] wrap-anywhere text-ink">{user.email}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-4">
            <dt className="text-sm text-muted">Account role</dt>
            <dd className="text-[0.9375rem] font-[550] text-ink capitalize">{user.role}</dd>
          </div>
        </dl>
      </section>
    </main>
  )
}
