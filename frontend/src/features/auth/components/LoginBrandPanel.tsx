import heroImage from '../../../assets/login-hero.webp'
import { DocumentIcon } from '../../../shared/components/DocumentIcon'

export function LoginBrandPanel() {
  return (
    <aside
      className="relative isolate hidden min-h-[38rem] overflow-hidden rounded-2xl bg-brand-surface text-white auth:block"
      aria-label="About BidLens"
    >
      <img
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_60%]"
        src={heroImage}
        alt=""
        fetchPriority="high"
      />
      <div
        className="absolute inset-0 -z-10 bg-linear-to-b from-brand-shade/22 via-transparent via-42% to-brand-shade/40"
        aria-hidden="true"
      />
      <div className="flex h-full min-h-full flex-col justify-between gap-16 p-8 desktop:p-[clamp(2rem,3.5vw,3.5rem)]">
        <div>
          <p className="mb-5.5 text-sm font-[650] tracking-[0.09em] uppercase">BidLens</p>
          <h2 className="text-[1.875rem] leading-[1.18] font-[650] tracking-[-0.065rem] desktop:text-[clamp(1.75rem,2.8vw,2.75rem)]">
            Tender intelligence.
            <br />A clearer perspective.
          </h2>
          <p className="mt-4.5 max-w-[32ch] text-base leading-[1.65] text-brand-copy">
            One workspace for tenders, offers, and purchase orders.
          </p>
        </div>
        <p className="flex items-center gap-3 text-sm text-brand-caption [&>svg]:size-6 [&>svg]:shrink-0">
          <DocumentIcon />
          <span>Built for procurement teams.</span>
        </p>
      </div>
    </aside>
  )
}
