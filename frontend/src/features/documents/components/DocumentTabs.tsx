import type { DocumentCounts, DocumentStatus } from '../interfaces/document'

interface DocumentTabsProps {
  counts: DocumentCounts
  value?: DocumentStatus
  onChange: (value: string) => void
}

export function DocumentTabs({ counts, value, onChange }: DocumentTabsProps) {
  const tabs = [
    { label: 'All documents', value: '', count: counts.all },
    { label: 'Needs review', value: 'needs_review', count: counts.needs_review },
    { label: 'Processing', value: 'processing', count: counts.processing },
  ]
  return (
    <nav
      aria-label="Document status filters"
      className="flex gap-1 overflow-x-auto border-b border-border/80 sm:gap-3"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          aria-pressed={(value ?? '') === tab.value}
          aria-label={`${tab.label}, ${tab.count} documents`}
          className={`relative flex cursor-pointer items-center gap-2 border-b-2 px-3 py-2.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-focus ${(value ?? '') === tab.value ? 'border-primary font-semibold text-primary' : 'border-transparent text-muted hover:text-ink'}`}
        >
          {tab.label}
          <span className="rounded-md bg-primary/6 px-1.5 text-xs text-primary">{tab.count}</span>
        </button>
      ))}
    </nav>
  )
}
