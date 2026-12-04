import { BrandLogo } from './BrandLogo'

export function LoadingScreen() {
  return (
    <main
      className="flex min-h-svh flex-col items-center justify-center gap-6 p-8"
      role="status"
      aria-live="polite"
    >
      <BrandLogo />
      <p className="text-[0.9375rem] text-muted">Opening your workspace…</p>
    </main>
  )
}
