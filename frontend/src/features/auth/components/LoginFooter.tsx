import { TextLinkButton } from '../../../shared/components/TextLinkButton'

interface LoginFooterProps {
  onHelp: () => void
}

export function LoginFooter({ onHelp }: LoginFooterProps) {
  return (
    <footer className="flex items-center justify-between gap-4 pt-8 text-[0.8125rem] text-muted max-[381px]:text-xs">
      <p>
        BidLens <span aria-hidden="true">·</span> Tender intelligence
      </p>
      <TextLinkButton className="text-sm" onClick={onHelp}>
        Help
      </TextLinkButton>
    </footer>
  )
}
