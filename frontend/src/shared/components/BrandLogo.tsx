import { Link } from 'react-router-dom'

export function BrandLogo() {
  return (
    <Link
      to="/"
      className="inline-flex w-fit items-center gap-3 text-primary no-underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus"
      aria-label="BidLens home"
    >
      <svg
        className="h-10 w-[2.2rem] shrink-0"
        viewBox="0 0 39 42"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="0" y="25" width="9" height="17" rx="2.5" />
        <rect x="14" y="13" width="9" height="29" rx="2.5" />
        <rect x="28" width="9" height="42" rx="2.5" />
      </svg>
      <span className="flex flex-col gap-[0.2rem]">
        <span className="text-[1.8rem] leading-none font-[750] tracking-[-0.075rem] text-ink">
          BidLens
        </span>
        <span className="text-sm leading-[1.35] font-[450] tracking-[-0.015rem]">
          Tender intelligence
        </span>
      </span>
    </Link>
  )
}
